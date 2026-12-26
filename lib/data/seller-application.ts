import "server-only"

import { api, ApiError } from "@/lib/api"
import type { SellerApplication } from "@/lib/seller-application"
import { getApiToken } from "@/lib/session"

/** The signed-in user's latest seller application, or null if none. */
export async function getMySellerApplication(): Promise<SellerApplication | null> {
  const token = await getApiToken()
  if (!token) throw new ApiError(401, "Please log in to continue")
  try {
    const { data } = await api.get<SellerApplication | null>(
      "/seller-applications/me",
      { auth: token }
    )
    return data ?? null
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}
