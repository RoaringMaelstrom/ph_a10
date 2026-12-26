"use client"

import * as React from "react"
import Link from "next/link"
import { Bell, CheckCheck, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  badgeCount,
  NOTIFICATIONS_PATH,
  type AppNotification,
} from "@/lib/notifications"
import { cn } from "@/lib/utils"

import { NotificationItem, NotificationItemSkeleton } from "./notification-item"
import {
  useLatestNotifications,
  useMarkRead,
  useUnreadCount,
} from "./use-notifications"

/**
 * Header bell: unread badge (polled every minute and on tab focus) and a
 * panel with the newest notifications. Opening one marks it read and goes
 * to its page; "View all" leads to the full list.
 */
export function NotificationBell({
  userId,
  className,
}: {
  userId: string
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const unread = useUnreadCount(userId)
  const latest = useLatestNotifications(userId, open)
  const { markOne, markAll } = useMarkRead(userId)

  const count = unread.data?.count ?? 0
  // Without a count (still loading, or it failed) don't claim "none unread".
  const label = !unread.data
    ? "Notifications"
    : count
      ? `Notifications, ${count} unread`
      : "Notifications, none unread"

  function openItem(notification: AppNotification) {
    if (!notification.isRead) markOne.mutate(notification)
    setOpen(false)
  }

  const rows = latest.data?.rows ?? []
  const hasUnread = count > 0 || rows.some((row) => !row.isRead)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            className={cn("relative", className)}
          />
        }
      >
        <Bell aria-hidden="true" />
        {count > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-destructive px-1 text-[0.625rem] leading-none font-semibold text-white tabular-nums ring-2 ring-background"
            aria-hidden="true"
          >
            {badgeCount(count)}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(24rem,calc(100vw-1rem))] gap-0 p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
          <PopoverTitle className="text-base font-semibold">
            Notifications
          </PopoverTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markAll.mutate()}
            disabled={!hasUnread || markAll.isPending}
          >
            <CheckCheck data-icon="inline-start" />
            Mark all as read
          </Button>
        </div>

        <div className="max-h-[min(26rem,60dvh)] overflow-y-auto p-1.5">
          {latest.isPending ? (
            <div aria-busy="true">
              <span className="sr-only">Loading notifications…</span>
              {Array.from({ length: 3 }, (_, index) => (
                <NotificationItemSkeleton key={index} />
              ))}
            </div>
          ) : latest.isError ? (
            <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                We couldn’t load your notifications.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => latest.refetch()}
                disabled={latest.isFetching}
              >
                <RotateCcw data-icon="inline-start" />
                Try again
              </Button>
            </div>
          ) : rows.length ? (
            <ul
              className="flex flex-col gap-1"
              aria-label="Latest notifications"
            >
              {rows.map((notification) => (
                <li key={notification._id}>
                  <NotificationItem
                    notification={notification}
                    onOpen={openItem}
                    compact
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
                <Bell className="size-5" aria-hidden="true" />
              </span>
              <p className="font-medium">You’re all caught up</p>
              <p className="text-sm text-muted-foreground">
                Updates on your orders, listings and account show up here.
              </p>
            </div>
          )}
        </div>

        <div className="border-t p-1.5">
          <Button
            variant="ghost"
            className="w-full"
            nativeButton={false}
            render={<Link href={NOTIFICATIONS_PATH} />}
            onClick={() => setOpen(false)}
          >
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
