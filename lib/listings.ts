/**
 * Listing types, constants and the browse-page URL contract.
 *
 * The browse page keeps every filter in the URL so results can be shared,
 * bookmarked and navigated with back/forward. This module is the one place
 * that reads those params (tolerantly: a bad value is dropped, never an
 * error) and writes them back (canonically: defaults are left out).
 *
 * Shared by Server Components (parsing searchParams, calling the API) and
 * Client Components (building hrefs from the filter form), so it must not
 * import anything server-only.
 */

export const LISTING_CONDITIONS = [
  { value: "new", label: "New", hint: "Unused, often still in its box" },
  {
    value: "like-new",
    label: "Like new",
    hint: "Barely used, with no visible wear",
  },
  {
    value: "used",
    label: "Used",
    hint: "Normal signs of use; works as it should",
  },
  {
    value: "refurbished",
    label: "Refurbished",
    hint: "Repaired or restored to full working order",
  },
] as const

export type ListingCondition = (typeof LISTING_CONDITIONS)[number]["value"]

export function conditionHint(condition: ListingCondition): string {
  return LISTING_CONDITIONS.find((item) => item.value === condition)?.hint ?? ""
}

export function conditionLabel(condition: ListingCondition): string {
  return (
    LISTING_CONDITIONS.find((item) => item.value === condition)?.label ??
    condition
  )
}

export const LISTING_SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most popular" },
] as const

export type ListingSort = (typeof LISTING_SORTS)[number]["value"]

export const DEFAULT_SORT: ListingSort = "newest"
export const LISTINGS_PER_PAGE = 12

/** Upper bound for price inputs: keeps URLs and Mongo queries sane. */
export const PRICE_LIMIT = 100_000_000
const MAX_PAGE = 1000
const MAX_TEXT = 100

/** Suggestions for the location filter (it still accepts any text). */
export const POPULAR_LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Gazipur",
  "Narayanganj",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Cumilla",
  "Barishal",
  "Rangpur",
  "Mymensingh",
] as const

// ---------------------------------------------------------------- API types

export type CategorySummary = {
  _id: string
  name: string
  slug: string
}

export type Category = CategorySummary & {
  description?: string
  image?: string
  isActive?: boolean
  /** Approved listings in this category (computed by the API). */
  listingCount?: number
}

export type ListingStatus =
  "pending" | "approved" | "active" | "rejected" | "sold"

/** A listing as returned by `GET /listings` (category joined by the API). */
export type ListingSummary = {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  condition: ListingCondition
  location: string
  category: CategorySummary | null
  isFeatured?: boolean
  views?: number
  createdAt: string
}

/**
 * A seller's own listing from `GET /listings/mine/:id`: any status, with
 * the admin's note when it was rejected.
 */
export type SellerListing = ListingSummary & {
  status: ListingStatus
  rejectionReason?: string
  updatedAt: string
}

/** Public seller profile embedded in `GET /listings/:id`. */
export type ListingSeller = {
  _id: string
  name: string
  image?: string | null
  businessName?: string | null
  createdAt: string
  /** Average of the seller's reviews; `count` 0 means no reviews yet. */
  rating: { average: number; count: number }
}

/** A single listing as returned by `GET /listings/:id`. */
export type ListingDetails = ListingSummary & {
  status: ListingStatus
  seller: ListingSeller
  updatedAt: string
}

/** Listings that can still be bought (sold ones stay viewable). */
export function isPurchasable(listing: ListingDetails): boolean {
  return listing.status === "approved" || listing.status === "active"
}

/** Mongo ObjectId shape: lets a page 404 without asking the API. */
export function isObjectId(value: string): boolean {
  return /^[a-f\d]{24}$/i.test(value)
}

/** Category slugs as the API stores them (`home-appliances`). */
export function isCategorySlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
}

// ------------------------------------------------------------- URL contract

export type ListingFilters = {
  q?: string
  /** Category slug. */
  category?: string
  minPrice?: number
  maxPrice?: number
  condition: ListingCondition[]
  location?: string
  sort: ListingSort
  page: number
}

export type RawSearchParams = Record<string, string | string[] | undefined>

export const EMPTY_FILTERS: ListingFilters = {
  condition: [],
  sort: DEFAULT_SORT,
  page: 1,
}

function first(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value
  const trimmed = raw?.trim()
  return trimmed ? trimmed : undefined
}

function text(value: string | string[] | undefined): string | undefined {
  return first(value)?.slice(0, MAX_TEXT)
}

function wholeNumber(
  value: string | string[] | undefined,
  { min, max }: { min: number; max: number }
): number | undefined {
  const raw = first(value)
  if (!raw || !/^\d+$/.test(raw)) return undefined
  const number = Number(raw)
  return number >= min && number <= max ? number : undefined
}

/** searchParams → filters. Never throws; invalid values are ignored. */
export function parseListingFilters(params: RawSearchParams): ListingFilters {
  let minPrice = wholeNumber(params.minPrice, { min: 0, max: PRICE_LIMIT })
  let maxPrice = wholeNumber(params.maxPrice, { min: 0, max: PRICE_LIMIT })
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    ;[minPrice, maxPrice] = [maxPrice, minPrice]
  }

  // `condition=new,used` (and repeated keys) → canonical order, no dupes.
  const requested = new Set(
    [params.condition]
      .flat()
      .flatMap((value) => value?.split(",") ?? [])
      .map((value) => value.trim())
  )
  const condition = LISTING_CONDITIONS.map((item) => item.value).filter(
    (value) => requested.has(value)
  )

  const sortParam = first(params.sort)
  const sort =
    LISTING_SORTS.find((item) => item.value === sortParam)?.value ??
    DEFAULT_SORT

  const category = first(params.category)?.toLowerCase()

  return {
    q: text(params.q),
    category: category && isCategorySlug(category) ? category : undefined,
    minPrice,
    maxPrice,
    condition,
    location: text(params.location),
    sort,
    page: wholeNumber(params.page, { min: 1, max: MAX_PAGE }) ?? 1,
  }
}

/** filters → URLSearchParams, leaving out defaults (page 1, newest). */
export function listingFiltersToSearchParams(
  filters: ListingFilters
): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.q) params.set("q", filters.q)
  if (filters.category) params.set("category", filters.category)
  if (filters.minPrice !== undefined)
    params.set("minPrice", String(filters.minPrice))
  if (filters.maxPrice !== undefined)
    params.set("maxPrice", String(filters.maxPrice))
  if (filters.condition.length)
    params.set("condition", filters.condition.join(","))
  if (filters.location) params.set("location", filters.location)
  if (filters.sort !== DEFAULT_SORT) params.set("sort", filters.sort)
  if (filters.page > 1) params.set("page", String(filters.page))
  return params
}

export const LISTINGS_PATH = "/listings"

/**
 * Where a browse UI lives. On `/listings` every filter is in the query
 * string. On `/categories/<slug>` the category comes from the path, so it
 * is locked: never written to the query and always sent to the API.
 */
export type BrowseScope = {
  basePath: string
  category?: CategorySummary
}

export const DEFAULT_SCOPE: BrowseScope = { basePath: LISTINGS_PATH }

export function categoryPath(slug: string): string {
  return `/categories/${slug}`
}

export function categoryScope(category: CategorySummary): BrowseScope {
  const { _id, name, slug } = category
  return { basePath: categoryPath(slug), category: { _id, name, slug } }
}

/**
 * Href for the browse page with `patch` applied. Any change goes back to
 * page 1 unless the patch sets `page` itself (pagination links).
 */
export function listingsHref(
  filters: ListingFilters,
  patch: Partial<ListingFilters> = {},
  basePath: string = LISTINGS_PATH
): string {
  const next: ListingFilters = { ...filters, page: 1, ...patch }
  if (basePath !== LISTINGS_PATH) next.category = undefined
  const qs = listingFiltersToSearchParams(next).toString()
  return qs ? `${basePath}?${qs}` : basePath
}

/** The filters actually sent to the API: adds a scope's locked category. */
export function scopedFilters(
  filters: ListingFilters,
  scope: BrowseScope
): ListingFilters {
  return scope.category
    ? { ...filters, category: scope.category.slug }
    : filters
}

/** Stable string for the current query: the results Suspense key. */
export function listingFiltersKey(filters: ListingFilters): string {
  return listingFiltersToSearchParams(filters).toString()
}

/** True when anything narrows the results (sort and page don't count). */
export function hasActiveFilters(filters: ListingFilters): boolean {
  return Boolean(
    filters.q ||
    filters.category ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.condition.length ||
    filters.location
  )
}

/** Query sent to `GET /listings` (see docs/SERVER_COMMITS.md, S6). */
export function listingFiltersToApiQuery(filters: ListingFilters) {
  return {
    q: filters.q,
    category: filters.category,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    condition: filters.condition.join(",") || undefined,
    location: filters.location,
    sort: filters.sort,
    page: filters.page,
    limit: LISTINGS_PER_PAGE,
  }
}
