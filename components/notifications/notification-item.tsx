"use client"

import Link from "next/link"
import {
  BadgeCheck,
  Bell,
  CircleCheck,
  CircleX,
  CreditCard,
  PackageCheck,
  PauseCircle,
  PlayCircle,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Truck,
  Unlock,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import {
  safeNotificationLink,
  timeAgo,
  type AppNotification,
} from "@/lib/notifications"
import { cn } from "@/lib/utils"

type Tone = "success" | "danger" | "warning" | "info"

const TYPE_STYLE: Record<string, { icon: LucideIcon; tone: Tone }> = {
  seller_application_approved: { icon: BadgeCheck, tone: "success" },
  seller_application_rejected: { icon: XCircle, tone: "danger" },
  listing_approved: { icon: CircleCheck, tone: "success" },
  listing_rejected: { icon: CircleX, tone: "danger" },
  listing_removed: { icon: Trash2, tone: "danger" },
  seller_suspended: { icon: PauseCircle, tone: "warning" },
  seller_reinstated: { icon: PlayCircle, tone: "success" },
  account_promoted: { icon: Store, tone: "success" },
  account_unbanned: { icon: Unlock, tone: "success" },
  order_placed: { icon: ShoppingBag, tone: "info" },
  payment_succeeded: { icon: CreditCard, tone: "success" },
  order_shipped: { icon: Truck, tone: "info" },
  order_delivered: { icon: PackageCheck, tone: "success" },
  order_cancelled: { icon: CircleX, tone: "warning" },
  review_received: { icon: Star, tone: "info" },
}

const TONE_CLASS: Record<Tone, string> = {
  success: "bg-success/15 text-success",
  danger: "bg-destructive/10 text-destructive",
  warning: "bg-highlight text-highlight-foreground",
  info: "bg-secondary text-primary",
}

function NotificationIcon({ type }: { type: string }) {
  const { icon: Icon, tone } = TYPE_STYLE[type] ?? {
    icon: Bell,
    tone: "info",
  }
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full",
        TONE_CLASS[tone]
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
    </span>
  )
}

/**
 * One notification. With a link it opens that page; either way, opening it
 * marks it read. Unread ones have a tinted background and a dot (plus
 * hidden text, so the state isn't colour alone).
 */
export function NotificationItem({
  notification,
  onOpen,
  compact = false,
}: {
  notification: AppNotification
  /** Called on click, before any navigation. */
  onOpen: (notification: AppNotification) => void
  /** The bell's panel: two-line message. */
  compact?: boolean
}) {
  const href = safeNotificationLink(notification.link)
  const unread = !notification.isRead

  const body = (
    <>
      <NotificationIcon type={notification.type} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-start justify-between gap-2">
          <span
            className={cn(
              "text-sm break-words",
              unread ? "font-semibold" : "font-medium"
            )}
          >
            {unread && <span className="sr-only">Unread: </span>}
            {notification.title}
          </span>
          {unread && (
            <span
              className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
              aria-hidden="true"
            />
          )}
        </span>
        <span
          className={cn(
            "text-sm break-words text-muted-foreground",
            compact && "line-clamp-2"
          )}
        >
          {notification.message}
        </span>
        <time
          dateTime={notification.createdAt}
          className="text-xs text-muted-foreground"
        >
          {timeAgo(notification.createdAt)}
        </time>
      </span>
    </>
  )

  const className = cn(
    "flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
    unread && "bg-secondary/60"
  )

  if (href) {
    return (
      <Link
        href={href}
        className={className}
        onClick={() => onOpen(notification)}
      >
        {body}
      </Link>
    )
  }

  return (
    <button
      type="button"
      className={cn(
        className,
        !unread && "cursor-default hover:bg-transparent"
      )}
      onClick={() => onOpen(notification)}
    >
      {body}
    </button>
  )
}

export function NotificationItemSkeleton() {
  return (
    <div className="flex items-start gap-3 p-3" aria-hidden="true">
      <span className="size-9 shrink-0 animate-pulse rounded-full bg-muted" />
      <span className="flex flex-1 flex-col gap-2">
        <span className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        <span className="h-4 w-full animate-pulse rounded bg-muted" />
        <span className="h-3 w-16 animate-pulse rounded bg-muted" />
      </span>
    </div>
  )
}
