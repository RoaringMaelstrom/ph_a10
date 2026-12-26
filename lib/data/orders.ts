import "server-only"

import { cache } from "react"

import { api, ApiError, type PaginationMeta } from "@/lib/api"
import { isObjectId } from "@/lib/listings"
import {
  isCheckoutSessionId,
  ORDERS_PER_PAGE,
  tabStatuses,
  type BuyerOrdersFilters,
  type Order,
  type PaymentVerification,
} from "@/lib/orders"
import { getApiToken } from "@/lib/session"

/**
 * Order and payment reads for the signed-in buyer. The API answers 404 for
 * orders and sessions that don't exist or belong to someone else.
 */

async function requireToken(): Promise<string> {
  const token = await getApiToken()
  if (!token) throw new ApiError(401, "Please log in to continue")
  return token
}

/**
 * One of the user's orders, or null when it isn't theirs or doesn't exist.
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

/** A page of the orders the signed-in user placed, newest first. */
export async function getMyOrders(
  filters: BuyerOrdersFilters
): Promise<BuyerOrdersPage> {
  const token = await requireToken()
  const { data, meta } = await api.get<Order[]>("/orders/mine", {
    auth: token,
    query: {
      status: tabStatuses(filters.status),
      page: filters.page,
      limit: ORDERS_PER_PAGE,
    },
  })
  return {
    orders: data,
    meta: meta ?? {
      page: filters.page,
      limit: ORDERS_PER_PAGE,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  }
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
