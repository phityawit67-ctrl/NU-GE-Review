import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, MessageSquare } from 'lucide-react';
import { Course, CourseStats } from '../types';
import { StarRating } from './StarRating';
import { getDifficultyBadgeStyle } from '../utils/storage';

interface PopularCoursesStripProps {
  courses: Course[];
  statsMap: Record<string, CourseStats>;
  onSelectCourse: (courseId: string) => void;
}

export function PopularCoursesStrip({
  courses,
  statsMap,
  onSelectCourse,
}: PopularCoursesStripProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [courses.length]);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const delta = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'left' ? -delta : delta,
      behavior: 'smooth',
    });
  };

  if (courses.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-8">
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-orange-50 text-[#F97316] flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-gray-900 truncate">
            วิชา GE ยอดฮิตที่นิสิตรีวิวมากที่สุด
          </h2>
        </div>

        {/* Sleek Scroll Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            disabled={!canScrollLeft}
            aria-label="เลื่อนซ้าย"
            className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:border-[#F97316] hover:text-[#F97316] text-gray-600 disabled:opacity-35 disabled:hover:border-gray-200 disabled:hover:text-gray-600 flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default shadow-xs"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            disabled={!canScrollRight}
            aria-label="เลื่อนขวา"
            className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:border-[#F97316] hover:text-[#F97316] text-gray-600 disabled:opacity-35 disabled:hover:border-gray-200 disabled:hover:text-gray-600 flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default shadow-xs"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Snap-Scroll Track */}
      <div className="relative">
        <div
          ref={scrollerRef}
          className="flex gap-4 overflow-x-auto nu-scrollbar-x scroll-smooth snap-x snap-mandatory pb-3.5 pt-1"
        >
          {courses.map((course, idx) => {
            const stats = statsMap[course.id];
            const diffStyle = getDifficultyBadgeStyle(stats.difficultyLabel);
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onSelectCourse(course.id)}
                className="snap-start shrink-0 w-[268px] sm:w-[292px] text-left bg-white hover:bg-[#FFFBF7] rounded-2xl border border-gray-200 hover:border-orange-300 p-4 sm:p-5 transition-all duration-150 shadow-xs cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-display text-xs font-bold text-[#C2410C] tabular-nums">
                    #{idx + 1} · {course.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-gray-500 tabular-nums">
                    <MessageSquare className="w-3 h-3 text-gray-400" />
                    {stats.reviewCount} รีวิว
                  </span>
                </div>

                <h3 className="font-display text-base font-semibold text-gray-900 group-hover:text-[#EA580C] transition-colors line-clamp-1">
                  {course.nameTh}
                </h3>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                  <StarRating rating={stats.avgRating} size="sm" showValue />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`px-2 py-0.5 rounded-md font-medium ${diffStyle.bg} ${diffStyle.text}`}>
                      {stats.difficultyLabel}
                    </span>
                    {stats.gradedCount > 0 && (
                      <span className="font-semibold text-emerald-700 tabular-nums">
                        A {stats.percentA}%
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Subtle right/left edge fade hints */}
        {canScrollRight && (
          <div
            className="hidden sm:block pointer-events-none absolute right-0 top-0 bottom-3.5 w-10 bg-gradient-to-l from-[#F9FAFB] to-transparent"
            aria-hidden="true"
          />
        )}
        {canScrollLeft && (
          <div
            className="hidden sm:block pointer-events-none absolute left-0 top-0 bottom-3.5 w-10 bg-gradient-to-r from-[#F9FAFB] to-transparent"
            aria-hidden="true"
          />
        )}
      </div>
    </section>
  );
}
