import { MessageSquareText } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { adminReviewsHref, type AdminReview } from "@/lib/admin"
import { getAdminReviews, type AdminPage } from "@/lib/data/admin"

import { PastLastPage } from "../../_components/result-states"
import { ReviewsTable } from "./reviews-table"

export async function ReviewsResults({ page }: { page: number }) {
  let result: AdminPage<AdminReview>
  try {
    result = await getAdminReviews(page)
  } catch (error) {
    console.error("[admin] could not load reviews:", error)
    return (
      <ErrorState
        title="We couldn’t load the reviews"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  const { rows, meta } = result

  if (!rows.length) {
    if (page > 1 && meta.total > 0) {
      return (
        <PastLastPage
          totalPages={meta.totalPages}
          firstPageHref={adminReviewsHref(1)}
        />
      )
    }
    return (
      <EmptyState
        icon={MessageSquareText}
        title="No reviews yet"
        description="Reviews show up here once buyers rate their delivered orders."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultsCount
        meta={meta}
        shown={rows.length}
        noun={{ one: "review", other: "reviews" }}
      />
      <ReviewsTable reviews={rows} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={adminReviewsHref}
      />
    </div>
  )
}
