import type { OrderStatus, PaymentStatus } from "@/lib/orders"

/**
 * Dashboard analytics as the Express API returns them (S13). Every figure
 * is computed on the server with MongoDB aggregation pipelines; the client
 * only formats and draws them.
 */

/** One calendar month, "YYYY-MM" in Bangladesh time. */
export type MonthKey = string

/** Listings by status. `live` merges approved and active listings. */
export type ListingStatusCounts = {
  live: number
  pending: number
  sold: number
  rejected: number
}

/** A recent order on an overview, with the other party's name. */
export type StatsOrder = {
  _id: string
  listing: { _id: string; title: string; image: string | null }
  /** The buyer on a seller overview, the seller on a buyer overview. */
  counterpart: { _id: string; name: string } | null
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

/** `GET /stats/admin`. */
export type AdminStats = {
  totals: {
    users: number
    /** Approved sellers. */
    sellers: number
    pendingApplications: number
    /** Listings that aren't deleted. */
    listings: number
    pendingListings: number
    orders: number
    /** Paid orders, net of refunds, in Taka. */
    revenue: number
  }
  /** The last 12 months, oldest first, months without orders as zero. */
  monthly: { month: MonthKey; revenue: number; orders: number }[]
  listingStatus: ListingStatusCounts
  /** Up to 6 categories with the most listings, largest first. */
  topCategories: {
    categoryId: string
    name: string
    slug: string
    count: number
  }[]
  /** Seller applications by the month they were submitted, last 12 months. */
  sellerApplications: {
    month: MonthKey
    submitted: number
    approved: number
    rejected: number
  }[]
  /** Up to 5 sellers with the most revenue, largest first. */
  topSellers: {
    sellerId: string
    name: string
    businessName: string | null
    revenue: number
    orders: number
  }[]
}

/** `GET /stats/seller`. */
export type SellerStats = {
  totals: {
    listings: number
    liveListings: number
    pendingListings: number
    soldListings: number
    /** Paid orders received. */
    orders: number
    /** Paid orders, net of refunds, in Taka. */
    revenue: number
    /** Paid orders waiting to be shipped. */
    pendingShipments: number
    rating: { average: number; count: number }
  }
  monthly: { month: MonthKey; revenue: number; orders: number }[]
  listingStatus: ListingStatusCounts
  /** The latest 5 orders received. */
  recentOrders: StatsOrder[]
}

/** A recent review on the buyer overview. */
export type StatsReview = {
  _id: string
  orderId: string
  rating: number
  comment: string
  createdAt: string
  listing: { _id: string; title: string; image: string | null }
}

/** `GET /stats/user`. */
export type UserStats = {
  totals: {
    orders: number
    /** Paid orders not yet delivered. */
    activeOrders: number
    /** Paid orders, net of refunds, in Taka. */
    spent: number
    wishlist: number
    reviews: number
  }
  monthly: { month: MonthKey; spent: number; orders: number }[]
  /** The latest 5 orders placed. */
  recentOrders: StatsOrder[]
  /** The latest 3 reviews written. */
  recentReviews: StatsReview[]
}

// ------------------------------------------------------------- Display

// en-US: "Sep", where en-GB prints "Sept" among three-letter months.
const shortMonth = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
})
const longMonth = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

function monthDate(month: MonthKey): Date | null {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  if (!match) return null
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
}

/** "Jan" on an axis, "January 2026" in a tooltip or table. */
export function formatMonth(
  month: MonthKey,
  style: "short" | "long" = "long"
): string {
  const date = monthDate(month)
  if (!date) return month
  return (style === "short" ? shortMonth : longMonth).format(date)
}

const compactFormatter = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
})

/** Axis ticks: in full under 10,000, compact (12K, 1.5L) from there. */
export function formatAxisNumber(value: number, max: number): string {
  if (max < 10_000) return new Intl.NumberFormat("en-IN").format(value)
  return compactFormatter.format(value)
}

/** The parts of the listing status bar, in the order they're drawn. */
export const LISTING_STATUS_PARTS = [
  { key: "live", label: "Live" },
  { key: "pending", label: "In review" },
  { key: "sold", label: "Sold" },
  { key: "rejected", label: "Rejected" },
] as const satisfies readonly {
  key: keyof ListingStatusCounts
  label: string
}[]

/** Share of a whole as a rounded percentage, "0%" when the whole is empty. */
export function percentOf(part: number, whole: number): string {
  if (whole <= 0) return "0%"
  const share = (part / whole) * 100
  if (share > 0 && share < 1) return "<1%"
  return `${Math.round(share)}%`
}
