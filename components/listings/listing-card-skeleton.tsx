import { Skeleton } from "@/components/ui/skeleton"
import { LISTINGS_PER_PAGE } from "@/lib/listings"

/** Shared by the results grid and its skeleton. */
export const LISTING_GRID_CLASS = "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"

/** Same footprint as ListingCard so the grid doesn't jump on load. */
export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-card">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="mt-auto flex flex-col gap-3 pt-1">
          <div className="flex items-end justify-between">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-8 w-full" />
        </div>
      </div>
    </div>
  )
}

export function ListingGridSkeleton({
  count = LISTINGS_PER_PAGE,
  className,
}: {
  count?: number
  className?: string
}) {
  return (
    <div role="status" aria-label="Loading listings" className={className}>
      <Skeleton className="mb-5 h-5 w-48" />
      <div className={LISTING_GRID_CLASS}>
        {Array.from({ length: count }, (_, index) => (
          <ListingCardSkeleton key={index} />
        ))}
      </div>
    </div>
  )
}
