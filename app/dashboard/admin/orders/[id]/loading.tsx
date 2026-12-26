import { Skeleton } from "@/components/ui/skeleton"

export default function AdminOrderDetailsLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">Loading order…</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-72" />
      </div>
      <Skeleton className="h-24 rounded-2xl" aria-hidden="true" />
      <div
        className="grid gap-6 @4xl/main:grid-cols-[minmax(0,1fr)_20rem]"
        aria-hidden="true"
      >
        <div className="flex flex-col gap-6">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <div className="flex flex-col gap-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
