import "server-only"

import { cache } from "react"

import { api, ApiError } from "@/lib/api"
import { isObjectId, type SellerListing } from "@/lib/listings"
import { getApiToken } from "@/lib/session"

/**
 * Reads for the seller's own listings. These need the seller's JWT, and the
 * API answers 404 for listings that don't exist or belong to someone else.
 */

/** One of the signed-in seller's listings (any status), or null. */
export const getMyListing = cache(
  async (id: string): Promise<SellerListing | null> => {
    if (!isObjectId(id)) return null
    const token = await getApiToken()
    if (!token) throw new ApiError(401, "Please log in to continue")
    try {
      const { data } = await api.get<SellerListing>(`/listings/mine/${id}`, {
        auth: token,
      })
      return data
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 403)
      ) {
        return null
      }
      throw error
    }
  }
)
