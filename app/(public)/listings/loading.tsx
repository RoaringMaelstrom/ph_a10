import { BrowseListingsSkeleton } from "@/components/listings/browse/browse-listings"
import { Skeleton } from "@/components/ui/skeleton"

export default function ListingsLoading() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <div className="flex max-w-3xl flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-6 w-full max-w-xl" />
      </div>
      <BrowseListingsSkeleton />
    </main>
  )
}
