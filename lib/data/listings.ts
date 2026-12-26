import "server-only"

import { cache } from "react"

import { api, type PaginationMeta } from "@/lib/api"
import {
  LISTINGS_PER_PAGE,
  listingFiltersToApiQuery,
  type Category,
  type ListingFilters,
  type ListingSummary,
} from "@/lib/listings"

/**
 * Public marketplace reads for Server Components. Search, filtering, sorting
 * and pagination all happen in the Express API (MongoDB query operators);
 * the client only forwards the URL filters.
 */

/** Active categories, deduplicated per request (filters + chips share it). */
export const getCategories = cache(async (): Promise<Category[]> => {
  const { data } = await api.get<Category[]>("/categories")
  return data
})

export type ListingsPage = {
  listings: ListingSummary[]
  meta: PaginationMeta
}

export async function getListings(
  filters: ListingFilters
): Promise<ListingsPage> {
  const { data, meta } = await api.get<ListingSummary[]>("/listings", {
    query: listingFiltersToApiQuery(filters),
  })
  return {
    listings: data,
    meta: meta ?? {
      page: filters.page,
      limit: LISTINGS_PER_PAGE,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  }
}

/**
 * Categories for filter UIs, or null when the API is unreachable. A filter
 * panel should still render (without categories) rather than fail the page.
 */
export const getCategoriesOrNull = cache(
  async (): Promise<Category[] | null> => {
    try {
      return await getCategories()
    } catch (error) {
      console.error("[listings] could not load categories:", error)
      return null
    }
  }
)
