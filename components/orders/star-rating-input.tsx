"use client"

import { useState, type Ref } from "react"
import { Star } from "lucide-react"

import { RATING_LABELS } from "@/lib/reviews"
import { cn } from "@/lib/utils"

/**
 * Pick 1–5 stars. Native radio buttons underneath, so arrow keys, focus
 * and screen readers work as for any radio group; hovering previews.
 */
export function StarRatingInput({
  ref,
  name,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  labelledBy,
  describedBy,
}: {
  /** Gets the selected star, or the first: where focus goes on errors. */
  ref?: Ref<HTMLInputElement>
  name: string
  value: number
  onChange: (value: number) => void
  onBlur?: () => void
  disabled?: boolean
  invalid?: boolean
  /** Id of the visible label for the group. */
  labelledBy: string
  describedBy?: string
}) {
  const [hovered, setHovered] = useState(0)
  const shown = hovered || value

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="flex items-center gap-1"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <label
            key={star}
            onMouseEnter={() => !disabled && setHovered(star)}
            className={cn(
              "rounded-md p-0.5 transition-transform has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              disabled
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer hover:scale-110"
            )}
          >
            <input
              ref={star === (value || 1) ? ref : undefined}
              type="radio"
              name={name}
              value={star}
              checked={value === star}
              disabled={disabled}
              onChange={() => onChange(star)}
              onBlur={onBlur}
              className="sr-only"
            />
            <Star
              aria-hidden="true"
              className={cn(
                "size-8 transition-colors",
                star <= shown
                  ? "fill-highlight text-highlight"
                  : invalid
                    ? "text-destructive/50"
                    : "text-muted-foreground/40"
              )}
            />
            <span className="sr-only">
              {star} {star === 1 ? "star" : "stars"}, {RATING_LABELS[star]}
            </span>
          </label>
        ))}
      </div>
      <span
        aria-hidden="true"
        className={cn(
          "text-sm font-medium",
          shown ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {shown ? RATING_LABELS[shown] : "Tap a star"}
      </span>
    </div>
  )
}
