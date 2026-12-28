import "server-only"

import { api, ApiError, type PaginationMeta } from "@/lib/api"
import { getApiToken } from "@/lib/session"
import { WISHLIST_PER_PAGE, type SavedListing } from "@/lib/wishlist"

export type WishlistPage = { listings: SavedListing[]; meta: PaginationMeta }

/** A page of the signed-in user's saved listings that are still public. */
export async function getMyWishlist(page: number): Promise<WishlistPage> {
  const token = await getApiToken()
  if (!token) throw new ApiError(401, "Please log in to continue")
  const { data, meta } = await api.get<SavedListing[]>("/users/me/wishlist", {
    auth: token,
    query: { page, limit: WISHLIST_PER_PAGE },
  })
  return {
    listings: data,
    meta: meta ?? {
      page,
      limit: WISHLIST_PER_PAGE,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  }
}
