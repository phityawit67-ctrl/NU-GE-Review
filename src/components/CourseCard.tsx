import { ArrowUpRight, MessageSquare } from 'lucide-react';
import { Course, CourseStats } from '../types';
import { StarRating } from './StarRating';
import { getDifficultyBadgeStyle, getGradeTrendStyle } from '../utils/storage';

interface CourseCardProps {
  course: Course;
  stats: CourseStats;
  onSelect: (courseId: string) => void;
}

export function CourseCard({ course, stats, onSelect }: CourseCardProps) {
  const diffStyle = getDifficultyBadgeStyle(stats.difficultyLabel);
  const gradeColor = getGradeTrendStyle(stats.gradeTrend);

  return (
    <button
      type="button"
      onClick={() => onSelect(course.id)}
      className="group text-left w-full h-full bg-[#FFFFFF] rounded-2xl border border-gray-200 hover:border-orange-300 hover:shadow-sm p-5 sm:p-6 flex flex-col justify-between transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
    >
      <div>
        {/* Top Row: Course Code + Category Badge */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-baseline gap-1.5 min-w-0 flex-wrap">
            <span className="font-display text-sm font-bold text-[#C2410C] tracking-wide tabular-nums">
              {course.code}
            </span>
            {course.legacyCodes && course.legacyCodes.length > 0 && (
              <span className="text-[11px] text-gray-400 tabular-nums whitespace-nowrap">
                (เดิม {course.legacyCodes.join(', ')})
              </span>
            )}
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-orange-50 text-[#C2410C] text-[11px] font-medium whitespace-nowrap shrink-0">
            {course.category}
          </span>
        </div>

        {/* Course Title */}
        <h3 className="font-display text-lg font-semibold text-gray-900 group-hover:text-[#EA580C] transition-colors leading-snug line-clamp-2">
          {course.nameTh}
        </h3>
        <p className="text-xs text-gray-500 mt-1 truncate">{course.nameEn}</p>

        {/* Star Rating & Review Count */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <StarRating rating={stats.avgRating} size="sm" showValue />
          <span className="inline-flex items-center gap-1 text-xs text-gray-500 tabular-nums">
            <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
            {stats.reviewCount} รีวิว
          </span>
        </div>
      </div>

      {/* Bottom Summary Metadata separated by subtle hairline */}
      <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-medium ${diffStyle.bg} ${diffStyle.text}`}
          >
            {stats.reviewCount > 0 ? stats.difficultyLabel : 'รอข้อมูล'}
          </span>
          <span aria-hidden="true" className="text-gray-300">
            ·
          </span>
          <span className={`font-medium truncate tabular-nums ${gradeColor}`}>
            {stats.gradedCount > 0
              ? `ได้ A ${stats.percentA}%`
              : stats.gradeTrend}
          </span>
        </div>
        <ArrowUpRight className="w-4 h-4 text-gray-300 group-hover:text-[#F97316] transition-colors shrink-0" />
      </div>
    </button>
  );
}
