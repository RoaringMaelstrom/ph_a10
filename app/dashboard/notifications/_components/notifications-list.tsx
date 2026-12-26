"use client"

import Link from "next/link"
import { BellOff, CheckCheck, CloudOff, RotateCcw } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import {
  NotificationItem,
  NotificationItemSkeleton,
} from "@/components/notifications/notification-item"
import {
  useMarkRead,
  useNotificationsPage,
} from "@/components/notifications/use-notifications"
import { Pagination } from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { formatNumber } from "@/lib/format"
import {
  notificationsHref,
  type AppNotification,
  type NotificationsFilters,
} from "@/lib/notifications"
import { cn } from "@/lib/utils"

/**
 * The full list, loaded in the browser so it shares one cache with the
 * header bell: marking something read in either place updates both.
 */
export function NotificationsList({
  userId,
  filters,
}: {
  userId: string
  filters: NotificationsFilters
}) {
  const query = useNotificationsPage(userId, filters)
  const { markOne, markAll } = useMarkRead(userId)

  function open(notification: AppNotification) {
    if (!notification.isRead) markOne.mutate(notification)
  }

  if (query.isPending) {
    return (
      <div
        className="rounded-2xl border bg-card p-2 shadow-card"
        aria-busy="true"
      >
        <span className="sr-only">Loading notifications…</span>
        {Array.from({ length: 5 }, (_, index) => (
          <NotificationItemSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (query.isError && !query.data) {
    return (
      <div role="alert">
        <EmptyState
          icon={CloudOff}
          tone="destructive"
          title="We couldn’t load your notifications"
          description="The marketplace server didn’t respond. Try again in a moment."
        >
          <Button
            size="lg"
            variant="outline"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
          >
            <RotateCcw data-icon="inline-start" />
            Try again
          </Button>
        </EmptyState>
      </div>
    )
  }

  const { rows, meta } = query.data
  const unreadView = filters.view === "unread"

  if (!rows.length) {
    if (filters.page > 1 && meta.total > 0) {
      return (
        <EmptyState
          icon={BellOff}
          title="This page is empty"
          description="There are fewer notifications now."
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href={notificationsHref({ ...filters, page: 1 })} />}
          >
            Back to page 1
          </Button>
        </EmptyState>
      )
    }
    return (
      <EmptyState
        icon={BellOff}
        title={unreadView ? "You’re all caught up" : "No notifications yet"}
        description={
          unreadView
            ? "You’ve read everything. New updates show up here."
            : "We’ll let you know about your orders, listings and account here."
        }
      >
        {unreadView && (
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href={notificationsHref({ view: "all", page: 1 })} />}
          >
            Show all notifications
          </Button>
        )}
      </EmptyState>
    )
  }

  const hasUnread = rows.some((row) => !row.isRead) || unreadView

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {`${formatNumber(meta.total)}${unreadView ? " unread" : ""} ${meta.total === 1 ? "notification" : "notifications"}`}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => markAll.mutate()}
          disabled={!hasUnread || markAll.isPending}
        >
          <CheckCheck data-icon="inline-start" />
          Mark all as read
        </Button>
      </div>

      <ul
        aria-label="Notifications"
        className={cn(
          "flex flex-col gap-1 rounded-2xl border bg-card p-2 shadow-card",
          query.isPlaceholderData && "opacity-70 transition-opacity"
        )}
      >
        {rows.map((notification) => (
          <li key={notification._id}>
            <NotificationItem notification={notification} onOpen={open} />
          </li>
        ))}
      </ul>

      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => notificationsHref({ ...filters, page })}
      />
    </div>
  )
}
