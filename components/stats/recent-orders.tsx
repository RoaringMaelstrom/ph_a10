import Link from "next/link"

import { ListingThumb } from "@/components/listings/listing-thumb"
import { RatingStars } from "@/components/listings/rating-stars"
import { OrderStatusBadge } from "@/components/orders/order-status-badge"
import { formatDate, formatPrice } from "@/lib/format"
import type { StatsOrder, StatsReview } from "@/lib/stats"

/** The latest few orders, each linking to its details page. */
export function RecentOrdersList({
  orders,
  orderHref,
  counterpartLabel,
}: {
  orders: StatsOrder[]
  orderHref: (id: string) => string
  counterpartLabel: "Buyer" | "Seller"
}) {
  return (
    <ul className="flex flex-col divide-y">
      {orders.map((order) => (
        <li
          key={order._id}
          className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
        >
          <ListingThumb
            src={order.listing.image ?? undefined}
            className="size-11"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Link
              href={orderHref(order._id)}
              className="truncate text-sm font-medium underline-offset-4 hover:underline"
            >
              {order.listing.title}
            </Link>
            <p className="truncate text-xs text-muted-foreground">
              {counterpartLabel}: {order.counterpart?.name ?? "Deleted account"}
              {" · "}
              <time dateTime={order.createdAt}>
                {formatDate(order.createdAt)}
              </time>
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-sm font-semibold">
              {formatPrice(order.amount)}
            </span>
            <OrderStatusBadge status={order.status} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** The buyer's latest reviews, newest first. */
export function RecentReviewsList({ reviews }: { reviews: StatsReview[] }) {
  return (
    <ul className="flex flex-col divide-y">
      {reviews.map((review) => (
        <li
          key={review._id}
          className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="min-w-0 truncate text-sm font-medium">
              {review.listing.title}
            </span>
            <RatingStars value={review.rating} />
          </div>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {review.comment}
          </p>
          <time
            dateTime={review.createdAt}
            className="text-xs text-muted-foreground"
          >
            {formatDate(review.createdAt)}
          </time>
        </li>
      ))}
    </ul>
  )
}
