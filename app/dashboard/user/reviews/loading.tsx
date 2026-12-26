import { Skeleton } from "@/components/ui/skeleton"

import { ReviewsSkeleton } from "./_components/reviews-results"

export default function MyReviewsLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">Loading your reviews…</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <ReviewsSkeleton />
    </div>
  )
}
