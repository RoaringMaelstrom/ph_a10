import { TableSkeleton } from "@/components/table-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

/** Route-level placeholder of an admin list: header, filters, table. */
export function AdminListSkeleton({
  label = "Loading…",
  avatar = false,
  toolbar = false,
}: {
  label?: string
  avatar?: boolean
  /** Add a second row for selects (listings page). */
  toolbar?: boolean
}) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <div
        className="flex flex-col gap-3 @4xl/main:flex-row @4xl/main:justify-between"
        aria-hidden="true"
      >
        <Skeleton className="h-10 w-full max-w-md rounded-xl" />
        <Skeleton className="h-10 w-full rounded-lg sm:max-w-sm" />
      </div>
      {toolbar && (
        <div className="flex flex-wrap gap-2" aria-hidden="true">
          <Skeleton className="h-9 w-44 rounded-lg" />
          <Skeleton className="h-9 w-44 rounded-lg" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
      )}
      <TableSkeleton avatar={avatar} />
    </div>
  )
}
