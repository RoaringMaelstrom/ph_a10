import "server-only"

import { cache } from "react"

import { api, ApiError, type PaginationMeta } from "@/lib/api"
import { isObjectId } from "@/lib/listings"
import {
  isCheckoutSessionId,
  ORDERS_PER_PAGE,
  salesTabStatuses,
  tabStatuses,
  type BuyerOrdersFilters,
  type Order,
  type PaymentVerification,
  type SalesFilters,
} from "@/lib/orders"
import { getApiToken } from "@/lib/session"

/**
 * Order and payment reads for the signed-in buyer or seller. The API
 * answers 404 for orders and sessions that don't exist or belong to
 * someone else.
 */

async function requireToken(): Promise<string> {
  const token = await getApiToken()
  if (!token) throw new ApiError(401, "Please log in to continue")
  return token
}

/**
 * One of the user's orders (as buyer or seller), or null when it isn't
 * theirs or doesn't exist. Pages still check which side the user is on.
 * Cached per request, so a page and its metadata share one call.
 */
export const getOrder = cache(async (id: string): Promise<Order | null> => {
  if (!isObjectId(id)) return null
  const token = await requireToken()
  try {
    const { data } = await api.get<Order>(`/orders/${id}`, { auth: token })
    return data
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
})

export type BuyerOrdersPage = { orders: Order[]; meta: PaginationMeta }

async function getOrdersPage(
  path: string,
  status: string | undefined,
  page: number
): Promise<BuyerOrdersPage> {
  const token = await requireToken()
  const { data, meta } = await api.get<Order[]>(path, {
    auth: token,
    query: { status, page, limit: ORDERS_PER_PAGE },
  })
  return {
    orders: data,
    meta: meta ?? {
      page,
      limit: ORDERS_PER_PAGE,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  }
}

/** A page of the orders the signed-in user placed, newest first. */
export function getMyOrders(
  filters: BuyerOrdersFilters
): Promise<BuyerOrdersPage> {
  return getOrdersPage(
    "/orders/mine",
    tabStatuses(filters.status),
    filters.page
  )
}

/**
 * A page of the signed-in seller's sales (paid or refunded orders for
 * their listings), newest first, with the buyer on each.
 */
export function getMySales(filters: SalesFilters): Promise<BuyerOrdersPage> {
  return getOrdersPage(
    "/orders/sales",
    salesTabStatuses(filters.status),
    filters.page
  )
}

/**
 * Asks the API to check a Stripe Checkout session. It runs the same
 * fulfilment as the webhook, so the order is marked paid even if the
 * webhook hasn't arrived yet; calling it again changes nothing.
 * Null when the session is unknown or belongs to someone else.
 */
export async function verifyPayment(
  sessionId: string
): Promise<PaymentVerification | null> {
  if (!isCheckoutSessionId(sessionId)) return null
  const token = await requireToken()
  try {
    const { data } = await api.get<PaymentVerification>("/payments/verify", {
      auth: token,
      query: { session_id: sessionId },
    })
    return data
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 400)
    ) {
      return null
    }
    throw error
  }
}
