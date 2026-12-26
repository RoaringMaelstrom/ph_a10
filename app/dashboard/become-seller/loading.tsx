import { Skeleton } from "@/components/ui/skeleton"

export default function BecomeSellerLoading() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8" aria-busy="true">
      <span className="sr-only">Loading your seller application…</span>
      <div className="flex flex-col gap-3" aria-hidden="true">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <Skeleton className="h-28 w-full rounded-2xl" aria-hidden="true" />
      <Skeleton className="h-96 w-full rounded-2xl" aria-hidden="true" />
    </div>
  )
}
