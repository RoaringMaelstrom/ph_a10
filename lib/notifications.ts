/**
 * In-app notifications: API types, query keys and display helpers shared by
 * the header bell and the notifications page. The other server modules
 * create them (S8, S9, S11); the client only reads and marks them read.
 *
 * Shared by Server and Client Components: nothing server-only here.
 */

import { formatDate } from "@/lib/format"
import type { RawSearchParams } from "@/lib/listings"

export const NOTIFICATIONS_PATH = "/dashboard/notifications"

/** Types the API sends today. Unknown ones still render, with a bell icon. */
export const NOTIFICATION_TYPES = [
  "seller_application_approved",
  "seller_application_rejected",
  "listing_approved",
  "listing_rejected",
  "listing_removed",
  "seller_suspended",
  "seller_reinstated",
  "account_promoted",
  "account_unbanned",
  "order_placed",
  "payment_succeeded",
  "order_shipped",
  "order_delivered",
  "order_cancelled",
  "review_received",
] as const

export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

/** Item of `GET /notifications` (server module S9). */
export type AppNotification = {
  _id: string
  type: NotificationType | (string & {})
  title: string
  message: string
  /** In-app path to open, e.g. `/dashboard/seller/listings`, or null. */
  link: string | null
  isRead: boolean
  createdAt: string
}

/** Items in the bell's panel; the page shows the rest. */
export const BELL_LIMIT = 8
export const NOTIFICATIONS_PAGE_SIZE = 20
/** How often the bell checks for new notifications. */
export const UNREAD_POLL_MS = 60 * 1000

/** Unread counts above this show as "99+". */
const BADGE_MAX = 99

export function badgeCount(count: number): string {
  return count > BADGE_MAX ? `${BADGE_MAX}+` : String(count)
}

/**
 * Query keys, scoped to the signed-in user so a shared browser never shows
 * one account's notifications to the next. Invalidate `all` after a change.
 */
export const notificationKeys = {
  all: ["notifications"] as const,
  user: (userId: string) => ["notifications", userId] as const,
  unread: (userId: string) => ["notifications", userId, "unread"] as const,
  latest: (userId: string) => ["notifications", userId, "latest"] as const,
  page: (userId: string, filters: NotificationsFilters) =>
    ["notifications", userId, "page", filters] as const,
}

// ------------------------------------------------------------ URL contract

export const NOTIFICATION_VIEWS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
] as const

export type NotificationView = (typeof NOTIFICATION_VIEWS)[number]["value"]

export type NotificationsFilters = { view: NotificationView; page: number }

function pick(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export function parseNotificationsFilters(
  params: RawSearchParams
): NotificationsFilters {
  const view = pick(params.view) === "unread" ? "unread" : "all"
  const page = Number(pick(params.page))
  return {
    view,
    page: Number.isInteger(page) && page > 1 && page <= 1000 ? page : 1,
  }
}

export function notificationsHref(filters: NotificationsFilters): string {
  const query = new URLSearchParams()
  if (filters.view !== "all") query.set("view", filters.view)
  if (filters.page > 1) query.set("page", String(filters.page))
  const search = query.toString()
  return search ? `${NOTIFICATIONS_PATH}?${search}` : NOTIFICATIONS_PATH
}

/** Query for `GET /notifications`. */
export function notificationsApiQuery(
  filters: NotificationsFilters,
  limit = NOTIFICATIONS_PAGE_SIZE
) {
  return {
    page: filters.page,
    limit,
    unread: filters.view === "unread" ? true : undefined,
  }
}

// ----------------------------------------------------------------- Display

/**
 * The notification's link if it is a path inside this app. Anything else
 * (another site, `javascript:`) is ignored, so a bad record can't send the
 * reader off-site.
 */
export function safeNotificationLink(link: string | null): string | null {
  if (!link || !link.startsWith("/") || link.startsWith("//")) return null
  if (link.includes("\\")) return null
  return link
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

const STEPS: [
  limit: number,
  unit: Intl.RelativeTimeFormatUnit,
  size: number,
][] = [
  [60, "second", 1],
  [60 * 60, "minute", 60],
  [60 * 60 * 24, "hour", 60 * 60],
  [60 * 60 * 24 * 7, "day", 60 * 60 * 24],
]

/**
 * "just now", "5 minutes ago", "yesterday"; older than a week, the date.
 * Notifications only render in the browser (they load after hydration),
 * so reading the clock here can't cause a hydration mismatch.
 */
export function timeAgo(value: string, now = Date.now()): string {
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) return "—"
  const seconds = Math.round((time - now) / 1000)
  const elapsed = Math.abs(seconds)
  if (elapsed < 45) return "just now"
  for (const [limit, unit, size] of STEPS) {
    if (elapsed < limit)
      return relative.format(Math.round(seconds / size), unit)
  }
  return formatDate(value)
}
