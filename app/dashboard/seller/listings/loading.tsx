import { Skeleton } from "@/components/ui/skeleton"

import { MyListingsSkeleton } from "./_components/my-listings-skeleton"

export default function MyListingsLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">Loading your listings…</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <Skeleton className="h-10 w-full max-w-md rounded-xl" />
      <MyListingsSkeleton />
    </div>
  )
}
