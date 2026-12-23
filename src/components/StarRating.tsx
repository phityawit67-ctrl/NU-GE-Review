import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (value: number) => void;
  showValue?: boolean;
}

const SIZE_MAP = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-7 h-7',
};

const RATING_LABELS: Record<number, string> = {
  1: 'ไม่แนะนำ',
  2: 'พอใช้ได้',
  3: 'ปานกลาง',
  4: 'ดีมาก',
  5: 'ดีเยี่ยม แนะนำเลย',
};

export function StarRating({
  rating,
  max = 5,
  size = 'sm',
  interactive = false,
  onChange,
  showValue = false,
}: StarRatingProps) {
  const iconClass = SIZE_MAP[size];

  if (interactive) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1" role="radiogroup" aria-label="ให้คะแนนความพึงพอใจ">
          {Array.from({ length: max }).map((_, idx) => {
            const value = idx + 1;
            const filled = value <= rating;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} ดาว`}
                onClick={() => onChange?.(value)}
                className="p-1 rounded-lg transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] cursor-pointer"
              >
                <Star
                  className={`${iconClass} transition-colors ${
                    filled
                      ? 'fill-[#F97316] text-[#F97316]'
                      : 'fill-gray-100 text-gray-300 hover:text-orange-300'
                  }`}
                />
              </button>
            );
          })}
        </div>
        {rating > 0 && (
          <span className="text-sm font-medium text-[#C2410C] tabular-nums">
            {rating}/5 · {RATING_LABELS[rating] ?? ''}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center gap-0.5" aria-label={`คะแนน ${rating} จาก ${max} ดาว`}>
        {Array.from({ length: max }).map((_, idx) => {
          const filled = idx + 1 <= Math.round(rating);
          return (
            <Star
              key={idx}
              className={`${iconClass} ${
                filled
                  ? 'fill-[#F97316] text-[#F97316]'
                  : 'fill-gray-100 text-gray-200'
              }`}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="ml-1 text-sm font-semibold text-gray-900 tabular-nums">
          {rating > 0 ? rating.toFixed(1) : '-'}
        </span>
      )}
    </div>
  );
}
