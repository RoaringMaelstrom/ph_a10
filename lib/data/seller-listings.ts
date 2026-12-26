import "server-only"

import { cache } from "react"

import { api, ApiError, type PaginationMeta } from "@/lib/api"
import { isObjectId, type SellerListing } from "@/lib/listings"
import { MY_LISTINGS_PER_PAGE, type MyListingsFilters } from "@/lib/seller"
import { getApiToken } from "@/lib/session"

/**
 * Reads for the seller's own listings. These need the seller's JWT, and the
 * API answers 404 for listings that don't exist or belong to someone else.
 */

async function requireToken(): Promise<string> {
  const token = await getApiToken()
  if (!token) throw new ApiError(401, "Please log in to continue")
  return token
}

export type MyListingsPage = {
  listings: SellerListing[]
  meta: PaginationMeta
}

/** A page of the signed-in seller's listings, newest first. */
export async function getMyListings(
  filters: MyListingsFilters
): Promise<MyListingsPage> {
  const token = await requireToken()
  const { data, meta } = await api.get<SellerListing[]>("/listings/mine", {
    auth: token,
    query: {
      status: filters.status === "all" ? undefined : filters.status,
      page: filters.page,
      limit: MY_LISTINGS_PER_PAGE,
    },
  })
  return {
    listings: data,
    meta: meta ?? {
      page: filters.page,
      limit: MY_LISTINGS_PER_PAGE,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  }
}

/** One of the signed-in seller's listings (any status), or null. */
export const getMyListing = cache(
  async (id: string): Promise<SellerListing | null> => {
    if (!isObjectId(id)) return null
    const token = await requireToken()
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
