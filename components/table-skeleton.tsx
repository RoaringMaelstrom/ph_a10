import { Skeleton } from "@/components/ui/skeleton"

const ROWS = 5

/**
 * Placeholder for a DataTable: cards on mobile, rows from `md` up. Each row
 * starts with a thumbnail (listings) or an avatar (`avatar`).
 */
export function TableSkeleton({ avatar = false }: { avatar?: boolean }) {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-4 w-40" />

      <div className="flex flex-col gap-3 md:hidden">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border bg-card p-4"
          >
            <div className="flex gap-3">
              <Skeleton
                className={
                  avatar ? "size-12 rounded-full" : "size-20 rounded-lg"
                }
              />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-5 w-20" />
              </div>
            </div>
            <Skeleton className="h-8 w-full" />
          </div>
        ))}
      </div>

      <div className="hidden flex-col rounded-2xl border bg-card md:flex">
        <div className="flex h-11 items-center border-b px-4">
          <Skeleton className="h-3 w-24" />
        </div>
        {Array.from({ length: ROWS }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b px-4 py-3 last:border-0"
          >
            <Skeleton
              className={
                avatar
                  ? "size-10 shrink-0 rounded-full"
                  : "size-14 shrink-0 rounded-lg"
              }
            />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3 max-w-72" />
              <Skeleton className="h-3 w-1/3 max-w-40" />
            </div>
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="hidden h-4 w-20 @4xl/main:block" />
            <Skeleton className="h-8 w-24" />
          </div>
        ))}
      </div>
    </div>
  )
}
