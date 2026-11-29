import { useState } from "react";
import { Star } from "lucide-react";

// Read-only stars. Supports partial values like 4.3
export const StarDisplay = ({ rating = 0, size = 16 }) => {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.max(0, Math.min(1, rating - (star - 1))) * 100;
        return (
          <span
            key={star}
            className="relative inline-block"
            style={{ width: size, height: size }}
          >
            <Star
              size={size}
              className="absolute text-gray-300 dark:text-gray-600"
            />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill}%` }}
            >
              <Star size={size} className="text-amber-500 fill-amber-500" />
            </span>
          </span>
        );
      })}
    </div>
  );
};

// Clickable stars used in the review form
const LABELS = ["", "Very bad", "Bad", "Good", "Very good", "Excellent"];

export const StarInput = ({ value, onChange, size = 28 }) => {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            className="cursor-pointer transition-transform hover:scale-110"
          >
            <Star
              size={size}
              className={
                star <= active
                  ? "text-amber-500 fill-amber-500"
                  : "text-gray-300 dark:text-gray-600"
              }
            />
          </button>
        ))}
      </div>
      {active > 0 && (
        <span className="text-sm font-medium text-muted-foreground">
          {LABELS[active]}
        </span>
      )}
    </div>
  );
};
