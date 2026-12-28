import type { ListingStatus, ListingSummary } from "@/lib/listings"

export const WISHLIST_PATH = "/dashboard/user/wishlist"
export const WISHLIST_PER_PAGE = 12

/** Item of `GET /users/me/wishlist`: a public listing, sold ones included. */
export type SavedListing = ListingSummary & { status?: ListingStatus }

export function wishlistHref(page: number): string {
  return page > 1 ? `${WISHLIST_PATH}?page=${page}` : WISHLIST_PATH
}
