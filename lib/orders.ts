import type { ListingCondition, RawSearchParams } from "@/lib/listings"

/** Orders and payments as the Express API returns them (S10/S11). */

export type OrderStatus =
  "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded"

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded"

/** Where the buyer wants the item delivered. */
export type ShippingAddress = {
  fullName: string
  phone: string
  addressLine: string
  city: string
  postalCode?: string | null
  note?: string | null
}

/**
 * The listing as it was when the order was placed. Kept on the order, so
 * it still renders after the seller edits or deletes the listing.
 */
export type OrderListing = {
  _id: string
  title: string
  image: string | null
  price: number
  condition?: ListingCondition | null
  /** True once the seller deleted the listing; its page is gone. */
  isDeleted?: boolean
}

export type OrderSeller = {
  _id: string
  name: string
  businessName?: string | null
  image?: string | null
  /** Admin reads only. */
  email?: string | null
}

/**
 * The buyer, on the seller's and admin's reads (null once the account is
 * closed). The delivery phone is on the shipping address.
 */
export type OrderBuyer = {
  _id: string
  name: string
  image?: string | null
  /** Admin reads only. */
  email?: string | null
}

/** The buyer's review of an order, once they've left one. */
export type OrderReview = {
  _id: string
  rating: number
  comment: string
  createdAt: string
}

/** `POST /orders` and `GET /orders/:id`. */
export type Order = {
  _id: string
  buyerId: string
  listing: OrderListing
  seller: OrderSeller | null
  /** Seller and admin reads only; buyers get their own id in `buyerId`. */
  buyer?: OrderBuyer | null
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  shippingAddress: ShippingAddress
  createdAt: string
  updatedAt: string
  /** When each step happened, for the timeline. Order reads only. */
  paidAt?: string | null
  shippedAt?: string | null
  deliveredAt?: string | null
  cancelledAt?: string | null
  refundedAt?: string | null
  /** Order reads only: null until the buyer reviews the order. */
  review?: OrderReview | null
  /** `GET /orders/:id` only: the payment, once there is one. */
  payment?: Payment | null
}

/** A payment record, written once Stripe confirms the charge. */
export type Payment = {
  _id: string
  orderId: string
  /** Shown to people: `TXN-20261227-8F3KQ2`. */
  transactionId: string
  amount: number
  currency: string
  status: "paid" | "refunded"
  createdAt: string
}

/** `POST /payments/checkout-session`. */
export type CheckoutSession = { url: string; sessionId: string }

/**
 * `GET /payments/verify?session_id=`. `pending` means Stripe hasn't settled
 * the charge yet (bank transfers, slow card checks); `expired` means the
 * buyer left the Stripe page without paying.
 */
export type PaymentVerification = {
  status: "paid" | "pending" | "failed" | "expired"
  order: Order
  payment: Payment | null
}

/** Stripe Checkout session ids, e.g. `cs_test_a1B2…`. */
export function isCheckoutSessionId(value: string): boolean {
  return /^cs_[A-Za-z0-9_]{8,255}$/.test(value)
}

/** Short, readable order reference: the last 8 characters of its id. */
export function orderReference(orderId: string): string {
  return `#${orderId.slice(-8).toUpperCase()}`
}

/**
 * The checkout page. With `orderId` (an unpaid order for this listing) the
 * form starts from that order's delivery details.
 */
export function checkoutPath(listingId: string, orderId?: string): string {
  const path = `/checkout/${listingId}`
  return orderId ? `${path}?order=${orderId}` : path
}

export const BUYER_HOME = "/dashboard/user"
export const BUYER_ORDERS_PATH = "/dashboard/user/orders"
export const SELLER_PURCHASES_PATH = "/dashboard/seller/purchases"
export const SELLER_SALES_PATH = "/dashboard/seller/sales"

/**
 * A buyer's orders live under their own dashboard: sellers see what they
 * bought as "purchases", next to their sales.
 */
export function ordersPathFor(role: string | null | undefined): string {
  return role === "seller" ? SELLER_PURCHASES_PATH : BUYER_ORDERS_PATH
}

export function orderPathFor(
  role: string | null | undefined,
  orderId: string
): string {
  return `${ordersPathFor(role)}/${orderId}`
}

// --------------------------------------------------------- Buyer actions

/** Unpaid orders can still be paid for, or cancelled. */
export function canPay(order: Order): boolean {
  return order.status === "pending" && order.paymentStatus !== "paid"
}

/** The buyer confirms the delivery once the seller has shipped. */
export function canMarkDelivered(order: Order): boolean {
  return order.status === "shipped"
}

/** One review per order, after delivery. */
export function canReview(order: Order): boolean {
  return order.status === "delivered" && !order.review
}

/** Paid (or since refunded) orders have a receipt. */
export function hasReceipt(order: Order): boolean {
  return order.paymentStatus === "paid" || order.paymentStatus === "refunded"
}

// -------------------------------------------------------- Seller actions

/** Paid orders waiting for the seller to send them. */
export function canShip(order: Order): boolean {
  return order.status === "confirmed" && order.paymentStatus === "paid"
}

/**
 * Sellers may also close a shipped order themselves, e.g. after handing the
 * item over in person. The buyer is told and can still review.
 */
export function canSellerMarkDelivered(order: Order): boolean {
  return order.status === "shipped"
}

// --------------------------------------------------------- Admin actions

/**
 * Admins refund paid orders that haven't been delivered (S11): Stripe pays
 * the buyer back and the listing goes back on sale.
 */
export function canRefund(order: Order): boolean {
  return (
    order.paymentStatus === "paid" &&
    (order.status === "confirmed" || order.status === "shipped")
  )
}

export function buyerDisplayName(order: Order): string | null {
  return order.buyer?.name ?? null
}

/** The seller's shop name if they have one, else their own name. */
export function sellerDisplayName(order: Order): string | null {
  return order.seller?.businessName || order.seller?.name || null
}

// ------------------------------------------------------------ Order lists

/**
 * Status tabs on a buyer's order list. Each sends its statuses to the API
 * as a comma-separated `status` (see docs/SERVER_COMMITS.md, S10).
 */
export const BUYER_ORDER_TABS = [
  { value: "all", label: "All", statuses: [] },
  { value: "to-pay", label: "To pay", statuses: ["pending"] },
  {
    value: "in-progress",
    label: "In progress",
    statuses: ["confirmed", "shipped"],
  },
  { value: "delivered", label: "Delivered", statuses: ["delivered"] },
  {
    value: "cancelled",
    label: "Cancelled",
    statuses: ["cancelled", "refunded"],
  },
] as const satisfies readonly {
  value: string
  label: string
  statuses: readonly OrderStatus[]
}[]

export type BuyerOrdersTab = (typeof BUYER_ORDER_TABS)[number]["value"]

export type BuyerOrdersFilters = { status: BuyerOrdersTab; page: number }

export const ORDERS_PER_PAGE = 10
const MAX_PAGE = 1000

function pick(value: string | string[] | undefined): string | undefined {
  return (Array.isArray(value) ? value[0] : value)?.trim()
}

/** A `?page=` value, clamped; 1 when missing or not a number. */
export function parsePage(value: string | string[] | undefined): number {
  const page = pick(value)
  return page && /^\d+$/.test(page)
    ? Math.min(Math.max(Number(page), 1), MAX_PAGE)
    : 1
}

/** searchParams → filters. Never throws; bad values fall back to defaults. */
export function parseBuyerOrdersFilters(
  params: RawSearchParams
): BuyerOrdersFilters {
  const statusParam = pick(params.status)
  const status =
    BUYER_ORDER_TABS.find((tab) => tab.value === statusParam)?.value ?? "all"
  return { status, page: parsePage(params.page) }
}

/** The statuses a tab covers, for the API; undefined for "all". */
export function tabStatuses(tab: BuyerOrdersTab): string | undefined {
  const statuses = BUYER_ORDER_TABS.find((item) => item.value === tab)
    ?.statuses as readonly OrderStatus[] | undefined
  return statuses?.length ? statuses.join(",") : undefined
}

/**
 * `<basePath>?status=…&page=…`, leaving out defaults. Any tab set whose
 * default is "all" (purchases and sales alike).
 */
export function buyerOrdersHref(
  basePath: string,
  filters: { status?: string; page?: number }
): string {
  const params = new URLSearchParams()
  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status)
  }
  if (filters.page && filters.page > 1) params.set("page", String(filters.page))
  const qs = params.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

// ------------------------------------------------------------ Seller sales

/**
 * Status tabs on the seller's sales. Sales are paid (or since refunded)
 * orders only: unpaid ones never reach the seller (S10).
 */
export const SALES_TABS = [
  { value: "all", label: "All", statuses: [] },
  { value: "to-ship", label: "To ship", statuses: ["confirmed"] },
  { value: "shipped", label: "Shipped", statuses: ["shipped"] },
  { value: "delivered", label: "Delivered", statuses: ["delivered"] },
  { value: "refunded", label: "Refunded", statuses: ["refunded"] },
] as const satisfies readonly {
  value: string
  label: string
  statuses: readonly OrderStatus[]
}[]

export type SalesTab = (typeof SALES_TABS)[number]["value"]

export type SalesFilters = { status: SalesTab; page: number }

export function parseSalesFilters(params: RawSearchParams): SalesFilters {
  const statusParam = pick(params.status)
  const status =
    SALES_TABS.find((tab) => tab.value === statusParam)?.value ?? "all"
  return { status, page: parsePage(params.page) }
}

export function salesTabStatuses(tab: SalesTab): string | undefined {
  const statuses = SALES_TABS.find((item) => item.value === tab)?.statuses as
    readonly OrderStatus[] | undefined
  return statuses?.length ? statuses.join(",") : undefined
}

export function salesHref(filters: Partial<SalesFilters>): string {
  return buyerOrdersHref(SELLER_SALES_PATH, filters)
}
