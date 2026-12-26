import { ListingGridSkeleton } from "@/components/listings/listing-card-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

import { FilterSidebarSkeleton } from "./_components/filter-sidebar"

export default function ListingsLoading() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <div className="flex max-w-3xl flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-6 w-full max-w-xl" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
        <div className="hidden lg:block">
          <FilterSidebarSkeleton />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex justify-end" aria-hidden="true">
            <Skeleton className="h-9 w-56" />
          </div>
          <ListingGridSkeleton />
        </div>
      </div>
    </main>
  )
}
