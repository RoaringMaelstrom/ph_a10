import { Skeleton } from "@/components/ui/skeleton"
import { NotificationItemSkeleton } from "@/components/notifications/notification-item"

export default function NotificationsLoading() {
  return (
    <div
      className="mx-auto flex w-full max-w-3xl flex-col gap-6"
      aria-busy="true"
    >
      <span className="sr-only">Loading notifications…</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <Skeleton className="h-10 w-48 rounded-xl" aria-hidden="true" />
      <div className="rounded-2xl border bg-card p-2 shadow-card">
        {Array.from({ length: 5 }, (_, index) => (
          <NotificationItemSkeleton key={index} />
        ))}
      </div>
    </div>
  )
}
