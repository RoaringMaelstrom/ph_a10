import { Skeleton } from "@/components/ui/skeleton"

import { RelatedListingsSkeleton } from "./_components/related-listings"

export default function ListingLoading() {
  return (
    <main
      className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12"
      role="status"
      aria-label="Loading listing"
    >
      <Skeleton className="h-5 w-64" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="flex flex-col gap-3">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="aspect-square rounded-xl" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-5 rounded-2xl border p-6">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-9 w-36" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
      </div>
      <RelatedListingsSkeleton />
    </main>
  )
}
