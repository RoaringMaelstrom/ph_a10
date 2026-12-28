import { TableSkeleton } from "@/components/table-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function AdminReviewsLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">Loading reviews…</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <TableSkeleton />
    </div>
  )
}
