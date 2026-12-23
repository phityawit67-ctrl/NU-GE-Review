import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  MessageSquarePlus,
  ThumbsUp,
  User as UserIcon,
} from 'lucide-react';
import {
  Course,
  CourseStats,
  DifficultyLevel,
  Review,
  ReviewSortOption,
  UserProfile,
} from '../types';
import { StarRating } from './StarRating';
import { getDifficultyBadgeStyle, getGradeTrendStyle, getInitials } from '../utils/storage';

interface CourseDetailPageProps {
  course: Course;
  stats: CourseStats;
  reviews: Review[];
  currentUser: UserProfile | null;
  onBack: () => void;
  onWriteReview: (courseId: string) => void;
  onToggleUpvote: (reviewId: string) => void;
}

const SORT_LABELS: { id: ReviewSortOption; label: string }[] = [
  { id: 'newest', label: 'ล่าสุด' },
  { id: 'helpful', label: 'มีประโยชน์มากสุด' },
  { id: 'highest', label: 'คะแนนสูงสุด' },
];

function renderTextWithLinks(text: string) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, idx) => {
    if (part.startsWith('http://') || part.startsWith('https://')) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#C2410C] hover:text-[#EA580C] underline underline-offset-2 break-all"
        >
          <span>ลิงก์เนื้อหาที่แนะนำ</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function CourseDetailPage({
  course,
  stats,
  reviews,
  currentUser,
  onBack,
  onWriteReview,
  onToggleUpvote,
}: CourseDetailPageProps) {
  const [sortBy, setSortBy] = useState<ReviewSortOption>('newest');
  const [onlyWithComment, setOnlyWithComment] = useState(false);

  const sortedReviews = useMemo(() => {
    const filtered = onlyWithComment
      ? reviews.filter((r) =>
          r.isFormImport
            ? Boolean(r.rawComment && r.rawComment.trim())
            : Boolean(r.contentAndWorkload.trim() || r.gradingAndExam.trim())
        )
      : reviews;

    const copy = [...filtered];
    if (sortBy === 'helpful') {
      return copy.sort((a, b) => b.helpfulCount - a.helpfulCount);
    }
    if (sortBy === 'highest') {
      return copy.sort((a, b) => b.rating - a.rating || b.helpfulCount - a.helpfulCount);
    }
    return copy.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [reviews, sortBy, onlyWithComment]);

  const diffStyle = getDifficultyBadgeStyle(stats.difficultyLabel);
  const gradeColor = getGradeTrendStyle(stats.gradeTrend);
  const activeUserId = currentUser?.id ?? 'guest-viewer';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-in">
      {/* Back Navigation */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-[#F97316] transition-colors mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>กลับหน้ารวมวิชา GE</span>
      </button>

      {/* Course Header Overview Card */}
      <section className="bg-[#FFFFFF] rounded-2xl border border-gray-200 overflow-hidden">
        <div className="elephant-pattern-bg px-6 sm:px-8 pt-6 sm:pt-8 pb-6 border-b border-orange-100">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
          <div className="min-w-0 flex-1 bg-white/85 backdrop-blur-[1px] rounded-2xl p-4 sm:p-5 border border-orange-200/60">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className="font-display text-base font-bold text-[#C2410C] tabular-nums">
                {course.code}
              </span>
              {course.legacyCodes && course.legacyCodes.length > 0 && (
                <span className="text-xs text-gray-500 tabular-nums">
                  (รหัสเดิม: {course.legacyCodes.join(', ')})
                </span>
              )}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-orange-50 text-[#C2410C] text-xs font-medium">
                {course.category}
              </span>
              <span className="text-xs text-gray-500 tabular-nums">
                {course.credits} หน่วยกิต
              </span>
              <span aria-hidden="true" className="text-gray-300 text-xs">
                ·
              </span>
              <span className="text-xs text-gray-500">{course.faculty}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 leading-tight [text-wrap:balance]">
              {course.nameTh}
            </h1>
            <p className="text-sm sm:text-base text-gray-500 mt-1">{course.nameEn}</p>
            {course.description && (
              <p className="mt-4 text-sm sm:text-[15px] text-gray-700 leading-relaxed max-w-3xl">
                {course.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onWriteReview(course.id)}
            className="h-11 px-5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>เขียนรีวิววิชานี้</span>
          </button>
        </div>
        </div>

        {/* 3-Column Summary Metrics */}
        <div className="px-6 sm:px-8 py-6 sm:py-7 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {/* Average Rating + Distribution */}
          <div>
            <div className="text-xs font-medium text-gray-500 mb-2">ความน่าเรียนเฉลี่ย</div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-4xl font-bold text-gray-900 tabular-nums">
                {stats.reviewCount > 0 ? stats.avgRating.toFixed(1) : '-'}
              </span>
              <span className="text-sm text-gray-400">/ 5.0</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <StarRating rating={stats.avgRating} size="sm" />
              <span className="text-xs text-gray-500 tabular-nums">
                จาก {stats.reviewCount} คำตอบ
              </span>
            </div>

            <div className="mt-4 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = stats.ratingDistribution[star] ?? 0;
                const pct = stats.reviewCount > 0 ? (count / stats.reviewCount) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-3 text-gray-600 tabular-nums font-medium">{star}</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#F97316] rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-gray-400 tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Difficulty Breakdown */}
          <div className="md:border-l md:border-gray-100 md:pl-8">
            <div className="text-xs font-medium text-gray-500 mb-2">ระดับความยากง่าย</div>
            <div className="flex items-center gap-2.5">
              <span
                className={`font-display text-2xl font-bold px-3 py-1 rounded-lg ${diffStyle.bg} ${diffStyle.text}`}
              >
                {stats.reviewCount > 0 ? stats.difficultyLabel : 'รอข้อมูล'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              สัดส่วนความเห็นจากนิสิตที่เคยเรียน
            </p>

            <div className="mt-4 space-y-2.5">
              {(['ง่าย', 'ปานกลาง', 'ยาก'] as DifficultyLevel[]).map((level) => {
                const count = stats.difficultyDistribution[level] ?? 0;
                const pct =
                  stats.reviewCount > 0 ? Math.round((count / stats.reviewCount) * 100) : 0;
                const barColor =
                  level === 'ง่าย'
                    ? 'bg-emerald-500'
                    : level === 'ยาก'
                    ? 'bg-rose-500'
                    : 'bg-amber-400';
                return (
                  <div key={level}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-700 font-medium">{level}</span>
                      <span className="text-gray-500 tabular-nums">
                        {pct}% ({count})
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Typical Grade Distribution */}
          <div className="md:border-l md:border-gray-100 md:pl-8">
            <div className="text-xs font-medium text-gray-500 mb-2">แนวโน้มเกรดจริง</div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className={`font-display text-2xl font-bold ${gradeColor}`}>
                {stats.gradedCount > 0 ? `ได้ A ${stats.percentA}%` : stats.gradeTrend}
              </span>
              {stats.gradedCount > 0 && (
                <span className="text-xs text-gray-500 tabular-nums">
                  ({stats.gradeACount}/{stats.gradedCount} คน)
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1.5">
              เกรดที่พบบ่อยที่สุด:{' '}
              <span className="font-semibold text-gray-900 tabular-nums">
                {stats.commonGrade}
              </span>
            </p>

            {stats.gradeDistribution.length > 0 ? (
              <div className="mt-4 space-y-2">
                {stats.gradeDistribution.slice(0, 5).map((item) => {
                  const pct =
                    stats.gradedCount > 0
                      ? Math.round((item.count / stats.gradedCount) * 100)
                      : 0;
                  return (
                    <div key={item.label} className="flex items-center gap-2.5 text-xs">
                      <span className="min-w-[36px] font-semibold text-gray-800 tabular-nums">
                        {item.label}
                      </span>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-400 rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-14 text-right text-gray-500 tabular-nums">
                        {pct}% ({item.count})
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 text-xs text-gray-400">ยังไม่มีข้อมูลเกรดในวิชานี้</p>
            )}
          </div>
        </div>
      </section>

      {/* Reviews Section Header & Sorting */}
      <section className="mt-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-gray-900">
              รีวิวจากนิสิตทั้งหมด ({sortedReviews.length})
            </h2>
            <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
              รวบรวมจากแบบสอบถามรีวิวจริง · มีข้อความรีวิว {stats.commentCount} รายการ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <label className="inline-flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none bg-white border border-gray-200 px-3 py-2 rounded-xl">
              <input
                type="checkbox"
                checked={onlyWithComment}
                onChange={(e) => setOnlyWithComment(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#F97316]"
              />
              <span>แสดงเฉพาะที่มีข้อความ</span>
            </label>

            <div className="inline-flex items-center gap-1 p-1 bg-white border border-gray-200 rounded-xl">
              {SORT_LABELS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSortBy(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    sortBy === tab.id
                      ? 'bg-orange-50 text-[#C2410C]'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Review List */}
        {sortedReviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
            <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="font-display text-lg font-semibold text-gray-900">
              ยังไม่มีรีวิวที่ตรงกับเงื่อนไขนี้
            </h3>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              เป็นคนแรกที่แชร์ประสบการณ์การเรียนเพื่อให้เพื่อนและรุ่นน้องตัดสินใจง่ายขึ้น
            </p>
            <button
              type="button"
              onClick={() => onWriteReview(course.id)}
              className="h-10 px-5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-medium text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>เขียนรีวิวแรกเลย</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedReviews.map((review) => {
              const revDiff = getDifficultyBadgeStyle(review.difficulty);
              const isUpvoted = review.upvotedBy.includes(activeUserId);

              return (
                <article
                  key={review.id}
                  className="bg-[#FFFFFF] rounded-2xl border border-gray-200 p-5 sm:p-6 transition-colors hover:border-gray-300"
                >
                  {/* Review Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#F9FAFB] border border-gray-200 text-gray-700 font-display font-semibold text-sm flex items-center justify-center shrink-0">
                        {review.isAnonymous ? (
                          <UserIcon className="w-4 h-4 text-gray-400" />
                        ) : (
                          getInitials(review.authorName)
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-medium text-sm text-gray-900">
                            {review.isAnonymous ? review.authorName || 'ไม่ระบุตัวตน' : review.authorName}
                          </span>
                          <span aria-hidden="true" className="text-gray-300 text-xs">
                            ·
                          </span>
                          <span className="text-xs text-gray-500 truncate">
                            {review.originalCode ? `รหัสวิชา ${review.originalCode}` : review.authorFaculty}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-gray-500 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            {review.submittedDateLabel
                              ? `${review.submittedDateLabel} (เทอม ${review.semester})`
                              : `เทอม ${review.semester}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <StarRating rating={review.rating} size="sm" showValue />
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-medium ${revDiff.bg} ${revDiff.text}`}
                      >
                        {review.rawDifficulty ?? review.difficulty}
                      </span>
                      {review.grade !== 'ไม่ระบุเกรด' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-orange-50 text-[#C2410C] text-xs font-semibold tabular-nums">
                          <Award className="w-3.5 h-3.5" />
                          เกรด {review.grade}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Review Body Sections */}
                  {review.isFormImport ? (
                    <div className="mt-4 text-sm sm:text-[15px] leading-relaxed">
                      {review.rawComment ? (
                        <p className="text-gray-800 whitespace-pre-line break-words">
                          {renderTextWithLinks(review.rawComment)}
                        </p>
                      ) : (
                        <p className="text-gray-400 text-sm italic">
                          ผู้ตอบแบบสอบถามไม่ได้เขียนความเห็นเพิ่มเติม (ให้คะแนนความยากและเกรดเท่านั้น)
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 space-y-4 text-sm sm:text-[15px] leading-relaxed">
                      <div>
                        <h4 className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-1">
                          <BookOpen className="w-3.5 h-3.5 text-[#F97316]" />
                          เนื้อหาที่เรียนและภาระงาน
                        </h4>
                        <p className="text-gray-800 whitespace-pre-line break-words">
                          {renderTextWithLinks(review.contentAndWorkload)}
                        </p>
                      </div>

                      {review.gradingAndExam.trim() && (
                        <div>
                          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-1">
                            <GraduationCap className="w-3.5 h-3.5 text-[#F97316]" />
                            การให้เกรดและข้อสอบ
                          </h4>
                          <p className="text-gray-800 whitespace-pre-line break-words">
                            {renderTextWithLinks(review.gradingAndExam)}
                          </p>
                        </div>
                      )}

                      {review.tips.trim() && (
                        <div className="bg-[#F9FAFB] rounded-xl p-3.5 border border-gray-100">
                          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] mb-1">
                            <Lightbulb className="w-3.5 h-3.5 text-[#F97316]" />
                            คำแนะนำสำหรับรุ่นน้อง
                          </h4>
                          <p className="text-gray-700 text-sm whitespace-pre-line break-words">
                            {renderTextWithLinks(review.tips)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Helpful Upvote Footer */}
                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      รีวิวนี้มีประโยชน์กับคุณไหม?
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleUpvote(review.id)}
                      className={`h-9 px-3.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                        isUpvoted
                          ? 'bg-orange-50 border-orange-300 text-[#C2410C]'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300 hover:text-[#C2410C]'
                      }`}
                    >
                      <ThumbsUp
                        className={`w-3.5 h-3.5 ${isUpvoted ? 'fill-[#F97316] text-[#F97316]' : ''}`}
                      />
                      <span>มีประโยชน์ ({review.helpfulCount})</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
