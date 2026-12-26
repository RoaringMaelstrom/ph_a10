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
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
] as const

export type ListingCondition = (typeof LISTING_CONDITIONS)[number]["value"]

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
}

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
    category:
      category && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)
        ? category
        : undefined,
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

/**
 * Href for the browse page with `patch` applied. Any change goes back to
 * page 1 unless the patch sets `page` itself (pagination links).
 */
export function listingsHref(
  filters: ListingFilters,
  patch: Partial<ListingFilters> = {}
): string {
  const next: ListingFilters = { ...filters, page: 1, ...patch }
  const qs = listingFiltersToSearchParams(next).toString()
  return qs ? `/listings?${qs}` : "/listings"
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
