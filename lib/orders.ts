import type { ListingCondition } from "@/lib/listings"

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
}

export type OrderSeller = {
  _id: string
  name: string
  businessName?: string | null
}

/** `POST /orders` and `GET /orders/:id`. */
export type Order = {
  _id: string
  buyerId: string
  listing: OrderListing
  seller: OrderSeller | null
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  shippingAddress: ShippingAddress
  createdAt: string
  updatedAt: string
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

/**
 * A buyer's orders live under their own dashboard: sellers see what they
 * bought as "purchases", next to their sales.
 */
export function ordersPathFor(role: string | null | undefined): string {
  return role === "seller"
    ? "/dashboard/seller/purchases"
    : "/dashboard/user/orders"
}

export function orderPathFor(
  role: string | null | undefined,
  orderId: string
): string {
  return `${ordersPathFor(role)}/${orderId}`
}
