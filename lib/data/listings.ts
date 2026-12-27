import "server-only"

import { cache } from "react"

import { ApiError, api, type PaginationMeta } from "@/lib/api"
import {
  EMPTY_FILTERS,
  LISTINGS_PER_PAGE,
  isCategorySlug,
  isObjectId,
  listingFiltersToApiQuery,
  type Category,
  type ListingDetails,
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

/** Runs `request`, turning an API 404 into null. Other errors still throw. */
async function orNull<T>(request: () => Promise<T>): Promise<T | null> {
  try {
    return await request()
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

/**
 * One listing, or null when it doesn't exist or isn't public. The API
 * counts a view on every call, so `cache` matters: generateMetadata and the
 * page share a single request.
 */
export const getListing = cache(
  async (id: string): Promise<ListingDetails | null> => {
    if (!isObjectId(id)) return null
    return orNull(async () => {
      const { data } = await api.get<ListingDetails>(`/listings/${id}`)
      return data
    })
  }
)

/** One active category by slug, or null when there is no such category. */
export const getCategory = cache(
  async (slug: string): Promise<Category | null> => {
    if (!isCategorySlug(slug)) return null
    return orNull(async () => {
      const { data } = await api.get<Category>(`/categories/${slug}`)
      return data
    })
  }
)

/** Newest listings from the same category, without the listing itself. */
export async function getRelatedListings(
  listing: ListingDetails,
  count = 4
): Promise<ListingSummary[]> {
  if (!listing.category) return []
  const { data } = await api.get<ListingSummary[]>("/listings", {
    query: {
      ...listingFiltersToApiQuery({
        ...EMPTY_FILTERS,
        category: listing.category.slug,
      }),
      limit: count + 1,
    },
  })
  return data.filter((item) => item._id !== listing._id).slice(0, count)
}

/** How many featured listings the home page shows. */
export const FEATURED_LISTINGS_COUNT = 6

/** Live listings an admin marked as featured, newest first (S5). */
export async function getFeaturedListings(
  count = FEATURED_LISTINGS_COUNT
): Promise<ListingSummary[]> {
  const { data } = await api.get<ListingSummary[]>("/listings/featured", {
    query: { limit: count },
  })
  return data
}
