import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Filter, PenSquare, Search, SlidersHorizontal } from 'lucide-react';
import {
  Course,
  FilterCategory,
  Review,
  SortOption,
  UserProfile,
} from './types';
import { FILTER_CATEGORIES, NU_LOGO_URL } from './data/mockData';
import {
  computeCourseStats,
  loadCourses,
  loadReviews,
  loadSession,
  saveCourses,
  saveReviews,
  saveSession,
} from './utils/storage';
import { LoginPage } from './components/LoginPage';
import { Navbar } from './components/Navbar';
import { CourseCard } from './components/CourseCard';
import { CourseDetailPage } from './components/CourseDetailPage';
import { ReviewSubmissionPayload, WriteReviewModal } from './components/WriteReviewModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { PopularCoursesStrip } from './components/PopularCoursesStrip';

type ViewMode = 'login' | 'home' | 'detail';

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'popular', label: 'ยอดนิยม' },
  { id: 'highest', label: 'คะแนนสูงสุด' },
  { id: 'mostReviews', label: 'รีวิวมากสุด' },
  { id: 'easiest', label: 'ง่ายที่สุด' },
];

export default function App() {
  const [courses, setCourses] = useState<Course[]>(() => loadCourses());
  const [reviews, setReviews] = useState<Review[]>(() => loadReviews());
  const [user, setUser] = useState<UserProfile | null>(() => loadSession());
  const [view, setView] = useState<ViewMode>(() => (loadSession() ? 'home' : 'login'));
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [modalCourseId, setModalCourseId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveCourses(courses);
  }, [courses]);

  useEffect(() => {
    saveReviews(reviews);
  }, [reviews]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => {
    setToast(message);
  };

  const courseStatsMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof computeCourseStats>> = {};
    for (const c of courses) {
      map[c.id] = computeCourseStats(c, reviews);
    }
    return map;
  }, [courses, reviews]);

  const totalHelpfulVotes = useMemo(
    () => reviews.reduce((sum, r) => sum + r.helpfulCount, 0),
    [reviews]
  );

  const popularTopCourses = useMemo(
    () =>
      [...courses]
        .sort((a, b) => {
          const sa = courseStatsMap[a.id];
          const sb = courseStatsMap[b.id];
          return sb.reviewCount - sa.reviewCount || sb.avgRating - sa.avgRating;
        })
        .slice(0, 7),
    [courses, courseStatsMap]
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = courses.filter((course) => {
      const matchCategory =
        selectedCategory === 'ทั้งหมด' || course.category === selectedCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      const matchLegacy =
        course.legacyCodes?.some((code) => code.toLowerCase().includes(q)) ?? false;
      return (
        course.code.toLowerCase().includes(q) ||
        matchLegacy ||
        course.nameTh.toLowerCase().includes(q) ||
        course.nameEn.toLowerCase().includes(q) ||
        course.faculty.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const sa = courseStatsMap[a.id];
      const sb = courseStatsMap[b.id];
      if (sortBy === 'highest') {
        return sb.avgRating - sa.avgRating || sb.reviewCount - sa.reviewCount;
      }
      if (sortBy === 'mostReviews') {
        return sb.reviewCount - sa.reviewCount || sb.avgRating - sa.avgRating;
      }
      if (sortBy === 'easiest') {
        const scoreA = sa.reviewCount > 0 ? sa.difficultyScore : 99;
        const scoreB = sb.reviewCount > 0 ? sb.difficultyScore : 99;
        return scoreA - scoreB || sb.avgRating - sa.avgRating;
      }
      // popular
      return (
        sb.totalHelpful +
        sb.reviewCount * 5 -
        (sa.totalHelpful + sa.reviewCount * 5)
      );
    });
  }, [courses, searchQuery, selectedCategory, sortBy, courseStatsMap]);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? null,
    [courses, selectedCourseId]
  );

  const selectedCourseReviews = useMemo(
    () => (selectedCourseId ? reviews.filter((r) => r.courseId === selectedCourseId) : []),
    [reviews, selectedCourseId]
  );

  const handleLogin = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    saveSession(loggedInUser);
    setView('home');
    showToast(`ยินดีต้อนรับคุณ ${loggedInUser.name}`);
  };

  const handleLogout = () => {
    setUser(null);
    saveSession(null);
    setSelectedCourseId(null);
    setView('login');
  };

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setSelectedCourseId(null);
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (view === 'detail' && q.trim().length > 0) {
      setView('home');
      setSelectedCourseId(null);
    }
  };

  const handleOpenWriteReview = (courseId?: string) => {
    setModalCourseId(courseId ?? null);
    setIsWriteModalOpen(true);
  };

  const handleSubmitReview = (payload: ReviewSubmissionPayload) => {
    let targetCourseId = payload.existingCourseId ?? '';

    if (payload.isNewCourse && payload.newCourse) {
      const existingByCode = courses.find(
        (c) => c.code.toLowerCase() === payload.newCourse!.code.toLowerCase()
      );
      if (existingByCode) {
        targetCourseId = existingByCode.id;
      } else {
        const createdCourse: Course = {
          id: `course-${Date.now()}`,
          code: payload.newCourse.code,
          nameTh: payload.newCourse.nameTh,
          nameEn: payload.newCourse.nameEn,
          category: payload.newCourse.category,
          faculty: payload.newCourse.faculty,
          credits: payload.newCourse.credits,
          description: payload.newCourse.description,
          createdAt: new Date().toISOString(),
        };
        setCourses((prev) => [createdCourse, ...prev]);
        targetCourseId = createdCourse.id;
      }
    }

    const author = user ?? {
      id: 'guest-writer',
      name: 'นิสิตผู้ร่วมรีวิว',
      studentId: 'guest',
      email: '',
      faculty: 'ไม่ระบุคณะ',
    };

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      courseId: targetCourseId,
      authorId: author.id,
      authorName: payload.isAnonymous ? 'ไม่ระบุตัวตน' : author.name,
      authorFaculty: author.faculty,
      isAnonymous: payload.isAnonymous,
      rating: payload.rating,
      difficulty: payload.difficulty,
      grade: payload.grade,
      semester: payload.semester,
      contentAndWorkload: payload.contentAndWorkload,
      gradingAndExam: payload.gradingAndExam,
      tips: payload.tips,
      helpfulCount: 0,
      upvotedBy: [],
      createdAt: new Date().toISOString(),
    };

    setReviews((prev) => [newReview, ...prev]);
    setIsWriteModalOpen(false);
    setModalCourseId(null);
    setSelectedCourseId(targetCourseId);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('ส่งรีวิวเรียบร้อยแล้ว ขอบคุณที่ร่วมแบ่งปันข้อมูลครับ');
  };

  const handleToggleUpvote = (reviewId: string) => {
    const actorId = user?.id ?? 'guest-viewer';
    setReviews((prev) =>
      prev.map((rev) => {
        if (rev.id !== reviewId) return rev;
        const hasUpvoted = rev.upvotedBy.includes(actorId);
        return {
          ...rev,
          helpfulCount: hasUpvoted ? Math.max(0, rev.helpfulCount - 1) : rev.helpfulCount + 1,
          upvotedBy: hasUpvoted
            ? rev.upvotedBy.filter((id) => id !== actorId)
            : [...rev.upvotedBy, actorId],
        };
      })
    );
  };

  if (view === 'login') {
    return (
      <LoginPage
        onLogin={handleLogin}
        onBrowseAsGuest={() => setView('home')}
        courseCount={courses.length}
        reviewCount={reviews.length}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900 flex flex-col">
      <ScrollProgressBar />
      <Navbar
        user={user}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onOpenWriteReview={() => handleOpenWriteReview(selectedCourseId ?? undefined)}
        onGoHome={handleGoHome}
        onLogout={handleLogout}
        onGoLogin={() => setView('login')}
      />

      <main className="flex-1">
        {view === 'detail' && selectedCourse ? (
          <CourseDetailPage
            course={selectedCourse}
            stats={courseStatsMap[selectedCourse.id]}
            reviews={selectedCourseReviews}
            currentUser={user}
            onBack={handleGoHome}
            onWriteReview={(id) => handleOpenWriteReview(id)}
            onToggleUpvote={handleToggleUpvote}
          />
        ) : (
          <div className="animate-fade-in">
            {/* Emphasized Heading Hero Band with Cute Plump Orange Elephant Pattern */}
            <section className="elephant-pattern-bg border-b border-orange-200/70">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                  <div className="max-w-2xl">
                    <div className="inline-block bg-white/85 backdrop-blur-[1px] rounded-2xl px-5 py-4 border border-orange-200/60 shadow-xs">
                      <h1 className="font-display text-2xl sm:text-3xl lg:text-[36px] font-bold text-gray-900 leading-tight [text-wrap:balance]">
                        รวมรีวิววิชาศึกษาทั่วไป (GE){' '}
                        <span className="text-[#EA580C] underline decoration-orange-300 decoration-4 underline-offset-4">
                          มหาวิทยาลัยนเรศวร
                        </span>
                      </h1>
                      <p className="mt-2.5 text-sm sm:text-base text-gray-700 leading-relaxed">
                        รวบรวมข้อมูลรีวิวจริงจากนิสิตมหาวิทยาลัยนเรศวร เปรียบเทียบระดับความยาก
                        และสัดส่วนเกรด A ของแต่ละวิชา GE ก่อนกดลงทะเบียน
                      </p>
                    </div>
                  </div>

                  {/* Quick Summary Counters */}
                  <div className="inline-flex items-center gap-6 sm:gap-8 text-sm shrink-0 bg-white/90 backdrop-blur-[1px] rounded-2xl px-5 py-3.5 border border-orange-200/60 shadow-xs self-start lg:self-auto">
                    <div>
                      <div className="font-display text-2xl font-bold text-gray-900 tabular-nums">
                        {courses.length}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">วิชา GE ทั้งหมด</div>
                    </div>
                    <div className="h-8 w-px bg-orange-200/80" aria-hidden="true" />
                    <div>
                      <div className="font-display text-2xl font-bold text-gray-900 tabular-nums">
                        {reviews.length}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">รีวิวจากนิสิต</div>
                    </div>
                    <div className="h-8 w-px bg-orange-200/80" aria-hidden="true" />
                    <div>
                      <div className="font-display text-2xl font-bold text-[#EA580C] tabular-nums">
                        {totalHelpfulVotes}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">โหวตมีประโยชน์</div>
                    </div>
                  </div>
                </div>

                {/* Category Filter Tabs */}
                <div className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {FILTER_CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`h-9 px-4 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                          active
                            ? 'bg-[#F97316] border-[#F97316] text-white shadow-xs'
                            : 'bg-[#FFFFFF] border-gray-200 text-gray-600 hover:border-orange-300 hover:text-[#C2410C]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Horizontal Popular GE Courses Carousel Strip */}
            {selectedCategory === 'ทั้งหมด' && !searchQuery.trim() && (
              <PopularCoursesStrip
                courses={popularTopCourses}
                statsMap={courseStatsMap}
                onSelectCourse={handleSelectCourse}
              />
            )}

            {/* Course Feed Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
              {/* Toolbar Row */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <span>
                    แสดงผล{' '}
                    <strong className="font-semibold text-gray-900 tabular-nums">
                      {filteredCourses.length}
                    </strong>{' '}
                    รายวิชา
                    {selectedCategory !== 'ทั้งหมด' && (
                      <span className="text-gray-500"> · หมวด {selectedCategory}</span>
                    )}
                    {searchQuery.trim() && (
                      <span className="text-[#C2410C]"> · คำค้น "{searchQuery.trim()}"</span>
                    )}
                  </span>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <SlidersHorizontal className="w-4 h-4 text-gray-400" />
                  <label htmlFor="sortCourses" className="text-xs text-gray-500 whitespace-nowrap">
                    เรียงตาม:
                  </label>
                  <select
                    id="sortCourses"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-9 px-3 rounded-lg bg-white border border-gray-200 focus:border-[#F97316] text-xs font-medium text-gray-800 outline-none cursor-pointer"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#F97316] flex items-center justify-center mx-auto mb-3.5">
                    <Search className="w-6 h-6" />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-gray-900">
                    ไม่พบรายวิชาที่ตรงกับเงื่อนไขการค้นหา
                  </h2>
                  <p className="text-sm text-gray-500 mt-1 mb-6 max-w-md mx-auto">
                    ลองเปลี่ยนคำค้นหาหรือหมวดหมู่ หรือเพิ่มรายวิชาใหม่พร้อมเขียนรีวิวแรกได้เลย
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('ทั้งหมด');
                      }}
                      className="h-10 px-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium transition-colors cursor-pointer"
                    >
                      ล้างตัวกรองทั้งหมด
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenWriteReview()}
                      className="h-10 px-5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <PenSquare className="w-4 h-4" />
                      <span>เพิ่มวิชาใหม่และเขียนรีวิว</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      stats={courseStatsMap[course.id]}
                      onSelect={handleSelectCourse}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="bg-[#FFFFFF] border-t border-gray-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
            <img
              src={NU_LOGO_URL}
              alt="มหาวิทยาลัยนเรศวร"
              className="h-8 w-auto object-contain"
            />
            <span aria-hidden="true" className="hidden sm:inline text-gray-300">
              ·
            </span>
            <span>รวมรีวิววิชาศึกษาทั่วไป (GE) มหาวิทยาลัยนเรศวร</span>
          </div>
          <div className="text-gray-400">
            ข้อมูลรีวิวและโหวตถูกบันทึกในเบราว์เซอร์ของคุณ (Local Storage)
          </div>
        </div>
      </footer>

      {/* Write Review Modal */}
      <WriteReviewModal
        isOpen={isWriteModalOpen}
        courses={courses}
        preselectedCourseId={modalCourseId}
        currentUser={user}
        onClose={() => {
          setIsWriteModalOpen(false);
          setModalCourseId(null);
        }}
        onSubmit={handleSubmitReview}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 max-w-sm bg-gray-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm animate-fade-in"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F97316] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
