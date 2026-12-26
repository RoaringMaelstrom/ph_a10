import { format } from "date-fns"
import { BadgeCheck, CalendarDays } from "lucide-react"

import { UserAvatar } from "@/components/layout/user-avatar"
import { RatingStars } from "@/components/listings/rating-stars"
import type { ListingSeller } from "@/lib/listings"
import { cn } from "@/lib/utils"

/** Seller profile on a listing: who they are and how buyers rate them. */
export function SellerCard({
  seller,
  className,
}: {
  seller: ListingSeller
  className?: string
}) {
  const displayName = seller.businessName || seller.name
  const { average, count } = seller.rating

  return (
    <section
      aria-labelledby="seller-heading"
      className={cn(
        "flex flex-col gap-4 rounded-2xl border bg-card p-5",
        className
      )}
    >
      <h2
        id="seller-heading"
        className="text-sm font-semibold tracking-wide text-muted-foreground uppercase"
      >
        Sold by
      </h2>

      <div className="flex items-center gap-3">
        <UserAvatar
          name={displayName}
          image={seller.image}
          size="lg"
          className="size-12"
        />
        <div className="flex min-w-0 flex-col">
          <p className="flex min-w-0 items-center gap-1.5 font-semibold">
            <span className="truncate">{displayName}</span>
            <BadgeCheck
              className="size-4 shrink-0 text-primary"
              aria-label="Verified seller"
            />
          </p>
          {seller.businessName && (
            <p className="truncate text-sm text-muted-foreground">
              {seller.name}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 text-sm">
        {count > 0 ? (
          <p className="flex flex-wrap items-center gap-2">
            <RatingStars value={average} />
            <span className="font-semibold tabular-nums">
              {average.toFixed(1)}
            </span>
            <span className="text-muted-foreground">
              ({count} {count === 1 ? "review" : "reviews"})
            </span>
          </p>
        ) : (
          <p className="flex items-center gap-2 text-muted-foreground">
            <RatingStars value={0} />
            No reviews yet
          </p>
        )}
        <p className="flex items-center gap-2 text-muted-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
          Member since {format(new Date(seller.createdAt), "MMMM yyyy")}
        </p>
      </div>
    </section>
  )
}
