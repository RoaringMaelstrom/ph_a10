import Link from "next/link"
import { MessageSquareText, SearchX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { ListingThumb } from "@/components/listings/listing-thumb"
import { RatingStars } from "@/components/listings/rating-stars"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getMyReviews, type MyReviewsPage } from "@/lib/data/reviews"
import { formatDate } from "@/lib/format"
import { BUYER_ORDERS_PATH, orderReference } from "@/lib/orders"
import { MY_REVIEWS_PATH, RATING_LABELS, type Review } from "@/lib/reviews"

function reviewsHref(page: number): string {
  return page > 1 ? `${MY_REVIEWS_PATH}?page=${page}` : MY_REVIEWS_PATH
}

function ReviewCard({ review }: { review: Review }) {
  const seller = review.seller?.businessName || review.seller?.name
  const rounded = Math.round(review.rating)

  return (
    <article className="flex flex-1 flex-col gap-4 rounded-2xl border bg-card p-5 shadow-card">
      <div className="flex items-start gap-3">
        <ListingThumb
          src={review.listing.image ?? undefined}
          className="size-14"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="line-clamp-2 font-medium break-words">
            {review.listing.isDeleted ? (
              review.listing.title
            ) : (
              <Link
                href={`/listings/${review.listing._id}`}
                className="underline-offset-4 hover:text-primary hover:underline"
              >
                {review.listing.title}
              </Link>
            )}
          </h2>
          <p className="truncate text-sm text-muted-foreground">
            {seller ? `Seller: ${seller}` : "Seller account closed"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <RatingStars value={review.rating} />
        <span className="font-medium">{RATING_LABELS[rounded]}</span>
        <span aria-hidden="true" className="text-muted-foreground">
          ·
        </span>
        <time dateTime={review.createdAt} className="text-muted-foreground">
          {formatDate(review.createdAt)}
        </time>
      </div>

      <p className="text-sm text-pretty break-words whitespace-pre-line">
        {review.comment}
      </p>

      <Link
        href={`${BUYER_ORDERS_PATH}/${review.orderId}`}
        className="self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        View order {orderReference(review.orderId)}
      </Link>
    </article>
  )
}

export function ReviewsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-4 w-40" />
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border bg-card p-5"
          >
            <div className="flex gap-3">
              <Skeleton className="size-14 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

/** The user's reviews, newest first, with pagination. */
export async function ReviewsResults({ page }: { page: number }) {
  let result: MyReviewsPage
  try {
    result = await getMyReviews(page)
  } catch (error) {
    console.error("[reviews] could not load reviews:", error)
    return (
      <ErrorState
        title="We couldn’t load your reviews"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  const { reviews, meta } = result

  if (!reviews.length) {
    if (page > 1 && meta.total > 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="This page is empty"
          description={`There ${meta.totalPages === 1 ? "is only 1 page" : `are only ${meta.totalPages} pages`} of reviews.`}
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href={reviewsHref(1)} />}
          >
            Back to page 1
          </Button>
        </EmptyState>
      )
    }
    return (
      <EmptyState
        icon={MessageSquareText}
        title="No reviews yet"
        description="Once an order is delivered, you can rate the seller from your orders."
      >
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href={BUYER_ORDERS_PATH} />}
        >
          Go to my orders
        </Button>
      </EmptyState>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultsCount
        meta={meta}
        shown={reviews.length}
        noun={{ one: "review", other: "reviews" }}
      />
      <ul className="grid gap-4 md:grid-cols-2" aria-label="Your reviews">
        {reviews.map((review) => (
          <li key={review._id} className="flex">
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={reviewsHref}
      />
    </div>
  )
}
