import Link from "next/link"

import { ConditionBadge } from "@/components/listings/condition-badge"
import { ListingThumb } from "@/components/listings/listing-thumb"
import { formatPrice } from "@/lib/format"
import type { ListingCondition } from "@/lib/listings"
import { cn } from "@/lib/utils"

/**
 * The item being bought: photo, title, seller and price. Used for a live
 * listing at checkout and for an order's snapshot afterwards.
 */
export function OrderItem({
  title,
  image,
  price,
  sellerName,
  condition,
  href,
  className,
}: {
  title: string
  image: string | null | undefined
  price: number
  sellerName?: string | null
  condition?: ListingCondition | null
  /** Links the title, e.g. back to the listing. */
  href?: string
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 items-start gap-4", className)}>
      <ListingThumb src={image ?? undefined} className="size-20 rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="line-clamp-2 font-medium break-words">
          {href ? (
            <Link
              href={href}
              className="underline-offset-4 hover:text-primary hover:underline"
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        {sellerName && (
          <p className="truncate text-sm text-muted-foreground">
            Sold by {sellerName}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {condition ? <ConditionBadge condition={condition} /> : <span />}
          <span className="font-heading font-semibold tabular-nums">
            {formatPrice(price)}
          </span>
        </div>
      </div>
    </div>
  )
}
