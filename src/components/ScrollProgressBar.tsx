import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(pct);
      setShowTop(scrollTop > 320);
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Sleek top scroll progress hairline */}
      <div
        className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none bg-orange-100/60"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#FDBA74] via-[#F97316] to-[#EA580C] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Smooth floating Back-to-Top button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="เลื่อนกลับขึ้นด้านบน"
          title="กลับขึ้นด้านบน"
          className="fixed bottom-6 right-5 sm:right-6 z-40 w-11 h-11 rounded-full bg-white hover:bg-[#F97316] text-[#F97316] hover:text-white border border-orange-200 hover:border-[#F97316] shadow-md flex items-center justify-center transition-all duration-150 cursor-pointer animate-fade-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </>
  );
}
