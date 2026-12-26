import { BrowseListingsSkeleton } from "@/components/listings/browse/browse-listings"
import { Skeleton } from "@/components/ui/skeleton"

export default function CategoryLoading() {
  return (
    <main
      className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16"
      role="status"
      aria-label="Loading category"
    >
      <div className="flex flex-col gap-6">
        <Skeleton className="h-5 w-56" />
        <div className="flex items-start gap-5">
          <Skeleton className="hidden size-16 shrink-0 rounded-2xl sm:block" />
          <div className="flex w-full max-w-3xl flex-col gap-3">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-6 w-full" />
          </div>
        </div>
      </div>
      <BrowseListingsSkeleton />
    </main>
  )
}
