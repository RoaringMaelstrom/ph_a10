import { Skeleton } from "@/components/ui/skeleton"

export default function CheckoutLoading() {
  return (
    <main
      className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12"
      role="status"
      aria-label="Loading checkout"
    >
      <Skeleton className="h-5 w-72 max-w-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10">
        <div className="flex flex-col gap-5 rounded-2xl border p-6 lg:col-start-2 lg:row-start-1">
          <Skeleton className="h-6 w-36" />
          <div className="flex gap-4">
            <Skeleton className="size-20 rounded-xl" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="flex flex-col gap-5 rounded-2xl border p-6 lg:col-start-1 lg:row-start-1">
          <Skeleton className="h-6 w-40" />
          <div className="grid gap-5 sm:grid-cols-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
          <Skeleton className="h-16" />
          <div className="grid gap-5 sm:grid-cols-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
          <Skeleton className="h-24" />
        </div>
      </div>
    </main>
  )
}
