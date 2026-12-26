import "server-only"

import { api, ApiError } from "@/lib/api"
import { isObjectId } from "@/lib/listings"
import {
  isCheckoutSessionId,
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

/** One of the user's orders, or null when it isn't theirs or doesn't exist. */
export async function getOrder(id: string): Promise<Order | null> {
  if (!isObjectId(id)) return null
  const token = await requireToken()
  try {
    const { data } = await api.get<Order>(`/orders/${id}`, { auth: token })
    return data
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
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
