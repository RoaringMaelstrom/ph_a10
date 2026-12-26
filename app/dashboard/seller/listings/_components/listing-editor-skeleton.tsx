import { Skeleton } from "@/components/ui/skeleton"

export function ListingEditorSkeleton() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Loading listing form"
    >
      <div className="flex flex-col gap-4">
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <div className="grid gap-6 @4xl/main:grid-cols-[minmax(0,1fr)_17rem] @4xl/main:gap-8">
        <div className="flex flex-col gap-6">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
        <Skeleton className="order-first h-48 rounded-2xl @4xl/main:order-none" />
      </div>
    </div>
  )
}
