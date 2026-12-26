import { Skeleton } from "@/components/ui/skeleton"

export default function AdminUserLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">Loading account…</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-9 w-64" />
      </div>
      <div className="grid gap-6 @4xl/main:grid-cols-3" aria-hidden="true">
        <Skeleton className="h-72 rounded-2xl" />
        <div className="flex flex-col gap-6 @4xl/main:col-span-2">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
      <Skeleton className="h-6 w-40" aria-hidden="true" />
      <Skeleton className="h-48 rounded-2xl" aria-hidden="true" />
    </div>
  )
}
