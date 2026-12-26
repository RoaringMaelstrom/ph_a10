import type { ListingStatus, RawSearchParams } from "@/lib/listings"

/** Seller dashboard routes shared by pages, forms and redirects. */
export const SELLER_HOME = "/dashboard/seller"
export const SELLER_LISTINGS_PATH = "/dashboard/seller/listings"
export const NEW_LISTING_PATH = "/dashboard/seller/listings/create"

export function editListingPath(id: string): string {
  return `${SELLER_LISTINGS_PATH}/${id}/edit`
}

/** Where suspended sellers land: explains that their selling is paused. */
export const SELLER_SUSPENDED_PATH = "/unauthorized?reason=seller-suspended"

// ------------------------------------------------------------- My listings

/**
 * Status tabs on the My listings page. "live" covers both `approved` and
 * `active`; the API maps it (see docs/SERVER_COMMITS.md, S5).
 */
export const MY_LISTING_TABS = [
  { value: "all", label: "All" },
  { value: "live", label: "Live" },
  { value: "pending", label: "In review" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
] as const

export type MyListingsTab = (typeof MY_LISTING_TABS)[number]["value"]

export type MyListingsFilters = { status: MyListingsTab; page: number }

export const MY_LISTINGS_PER_PAGE = 10
const MAX_PAGE = 1000

/** searchParams → filters. Never throws; bad values fall back to defaults. */
export function parseMyListingsFilters(
  params: RawSearchParams
): MyListingsFilters {
  const pick = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.trim()

  const statusParam = pick(params.status)
  const status =
    MY_LISTING_TABS.find((tab) => tab.value === statusParam)?.value ?? "all"

  const pageParam = pick(params.page)
  const page =
    pageParam && /^\d+$/.test(pageParam)
      ? Math.min(Math.max(Number(pageParam), 1), MAX_PAGE)
      : 1

  return { status, page }
}

/** `/dashboard/seller/listings?status=…&page=…`, leaving out defaults. */
export function myListingsHref(filters: Partial<MyListingsFilters>): string {
  const params = new URLSearchParams()
  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status)
  }
  if (filters.page && filters.page > 1) params.set("page", String(filters.page))
  const qs = params.toString()
  return qs ? `${SELLER_LISTINGS_PATH}?${qs}` : SELLER_LISTINGS_PATH
}

/** Buyers can see the public page of live and sold listings only. */
export function isPubliclyVisible(status: ListingStatus): boolean {
  return status === "approved" || status === "active" || status === "sold"
}

/**
 * Sold listings can't be edited, so their details keep matching the order.
 * Deleting is always allowed: it is a soft delete that orders survive.
 */
export function canEditListing(status: ListingStatus): boolean {
  return status !== "sold"
}
