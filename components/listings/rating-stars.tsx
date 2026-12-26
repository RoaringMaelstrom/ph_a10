import { Star } from "lucide-react"

import { cn } from "@/lib/utils"

/** Five stars filled to `value` (0–5), with partial fill for fractions. */
export function RatingStars({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  const clamped = Math.min(5, Math.max(0, value))

  return (
    <span
      role="img"
      aria-label={`Rated ${clamped.toFixed(1)} out of 5`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.min(1, Math.max(0, clamped - index))
        return (
          <span key={index} className="relative size-4" aria-hidden="true">
            <Star className="absolute inset-0 size-4 text-muted-foreground/40" />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <Star className="size-4 fill-highlight text-highlight" />
            </span>
          </span>
        )
      })}
    </span>
  )
}
