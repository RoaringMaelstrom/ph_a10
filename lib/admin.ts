/**
 * Admin moderation: routes, API types and the URL contract of the users,
 * sellers, listings, orders and transactions pages. Every filter lives in the query string so a
 * view can be shared, bookmarked and navigated with back/forward. Parsing is
 * tolerant (bad values fall back to defaults) and hrefs leave defaults out.
 *
 * Shared by Server and Client Components: nothing server-only here.
 */

import type {
  CategorySummary,
  ListingCondition,
  ListingStatus,
  RawSearchParams,
} from "@/lib/listings"
import { isCategorySlug, isObjectId } from "@/lib/listings"
import type { Order, OrderStatus, PaymentStatus } from "@/lib/orders"
import type { SellerApplication } from "@/lib/seller-application"
import type { SellerStatus, UserRole } from "@/lib/validations/auth"

export const ADMIN_HOME = "/dashboard/admin"
export const ADMIN_USERS_PATH = `${ADMIN_HOME}/users`
export const ADMIN_SELLERS_PATH = `${ADMIN_HOME}/sellers`
export const ADMIN_LISTINGS_PATH = `${ADMIN_HOME}/listings`
export const ADMIN_CATEGORIES_PATH = `${ADMIN_HOME}/categories`
export const ADMIN_ORDERS_PATH = `${ADMIN_HOME}/orders`
export const ADMIN_TRANSACTIONS_PATH = `${ADMIN_HOME}/transactions`
export const ADMIN_REVIEWS_PATH = `${ADMIN_HOME}/reviews`

export function adminUserPath(id: string): string {
  return `${ADMIN_USERS_PATH}/${id}`
}

export function adminOrderPath(id: string): string {
  return `${ADMIN_ORDERS_PATH}/${id}`
}

/** Rows per page on every admin table. */
export const ADMIN_PAGE_SIZE = 20
const MAX_PAGE = 1000
const MAX_QUERY = 100

// ---------------------------------------------------------------- API types

/** Admins manage buyers and sellers; other admins never appear here. */
export type ManagedRole = Exclude<UserRole, "admin">

/** Item of `GET /admin/users` (server module S9). */
export type AdminUser = {
  _id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  role: ManagedRole
  sellerStatus: SellerStatus | null
  isBanned: boolean
  /** Seller tools paused by an admin; the account can still buy. */
  isSuspended: boolean
  businessName: string | null
  createdAt: string
}

export type SellerStats = {
  listings: number
  /** `approved` or `active` listings. */
  liveListings: number
  /** Paid orders as the seller. */
  sales: number
  /** Sum of paid sales, in Taka. */
  revenue: number
}

/** Item of `GET /admin/sellers` (server module S8). */
export type AdminSeller = AdminUser & {
  /** The account's latest submitted application, if any. */
  application: SellerApplication | null
  stats: SellerStats
}

/** A recent order on the user details page. */
export type AdminOrderSummary = {
  _id: string
  listing: { _id: string; title: string; image: string | null } | null
  /** The seller for a purchase, the buyer for a sale. */
  counterpart: { _id: string; name: string } | null
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

/** `GET /admin/users/:id`. */
export type AdminUserDetails = AdminUser & {
  address: string | null
  businessDescription: string | null
  banReason: string | null
  suspendReason: string | null
  application: SellerApplication | null
  stats: SellerStats & {
    /** Orders placed as a buyer. */
    orders: number
    /** Paid purchases, in Taka. */
    spent: number
  }
  /** Latest purchases, newest first. */
  orders: AdminOrderSummary[]
  /** Latest sales, newest first. */
  sales: AdminOrderSummary[]
}

export type AdminListingSeller = {
  _id: string
  name: string
  email: string
  businessName: string | null
  image?: string | null
}

/** Item of `GET /admin/listings` (server module S5): any status. */
export type AdminListing = {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  condition: ListingCondition
  location: string
  category: CategorySummary | null
  status: ListingStatus
  rejectionReason?: string | null
  isFeatured?: boolean
  views?: number
  seller: AdminListingSeller | null
  createdAt: string
  updatedAt: string
}

export function isLive(status: ListingStatus): boolean {
  return status === "approved" || status === "active"
}

// ------------------------------------------------------------- URL helpers

function pick(value: string | string[] | undefined): string | undefined {
  const raw = (Array.isArray(value) ? value[0] : value)?.trim()
  return raw ? raw : undefined
}

function parseQuery(value: string | string[] | undefined): string | undefined {
  return pick(value)?.slice(0, MAX_QUERY)
}

function parsePage(value: string | string[] | undefined): number {
  const raw = pick(value)
  if (!raw || !/^\d+$/.test(raw)) return 1
  return Math.min(Math.max(Number(raw), 1), MAX_PAGE)
}

function oneOf<T extends string>(
  options: readonly { value: T }[],
  value: string | string[] | undefined,
  fallback: T
): T {
  const raw = pick(value)
  return options.find((option) => option.value === raw)?.value ?? fallback
}

function hrefWith(
  path: string,
  entries: Record<string, string | number | undefined | false>
): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(entries)) {
    if (value === undefined || value === false || value === "") continue
    params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

// ------------------------------------------------------------------- Users

export const USER_VIEWS = [
  { value: "all", label: "All accounts" },
  { value: "buyers", label: "Buyers" },
  { value: "sellers", label: "Sellers" },
  { value: "banned", label: "Banned" },
] as const

export type UserView = (typeof USER_VIEWS)[number]["value"]

export type AdminUsersFilters = { q?: string; view: UserView; page: number }

export function parseAdminUsersFilters(
  params: RawSearchParams
): AdminUsersFilters {
  return {
    q: parseQuery(params.q),
    view: oneOf(USER_VIEWS, params.view, "all"),
    page: parsePage(params.page),
  }
}

/** Any change goes back to page 1 unless the patch sets `page`. */
export function adminUsersHref(
  filters: AdminUsersFilters,
  patch: Partial<AdminUsersFilters> = {}
): string {
  const next = { ...filters, page: 1, ...patch }
  return hrefWith(ADMIN_USERS_PATH, {
    q: next.q,
    view: next.view !== "all" && next.view,
    page: next.page > 1 && next.page,
  })
}

/** Query for `GET /admin/users`. */
export function adminUsersApiQuery(filters: AdminUsersFilters) {
  return {
    q: filters.q,
    role:
      filters.view === "buyers"
        ? "user"
        : filters.view === "sellers"
          ? "seller"
          : undefined,
    banned: filters.view === "banned" ? true : undefined,
    page: filters.page,
    limit: ADMIN_PAGE_SIZE,
  }
}

// ----------------------------------------------------------------- Sellers

/**
 * - `pending`: submitted applications waiting for a decision (buyers who
 *   applied and Sell sign-ups alike), oldest first
 * - `approved` / `suspended`: seller accounts that can sell / are paused
 * - `rejected`: accounts whose latest application was turned down
 */
export const SELLER_VIEWS = [
  { value: "pending", label: "Awaiting review" },
  { value: "approved", label: "Approved" },
  { value: "suspended", label: "Suspended" },
  { value: "rejected", label: "Rejected" },
] as const

export type SellerView = (typeof SELLER_VIEWS)[number]["value"]

export type AdminSellersFilters = {
  q?: string
  status: SellerView
  page: number
}

export function parseAdminSellersFilters(
  params: RawSearchParams
): AdminSellersFilters {
  return {
    q: parseQuery(params.q),
    status: oneOf(SELLER_VIEWS, params.status, "pending"),
    page: parsePage(params.page),
  }
}

export function adminSellersHref(
  filters: AdminSellersFilters,
  patch: Partial<AdminSellersFilters> = {}
): string {
  const next = { ...filters, page: 1, ...patch }
  return hrefWith(ADMIN_SELLERS_PATH, {
    q: next.q,
    status: next.status !== "pending" && next.status,
    page: next.page > 1 && next.page,
  })
}

export function adminSellersApiQuery(filters: AdminSellersFilters) {
  return {
    q: filters.q,
    status: filters.status,
    page: filters.page,
    limit: ADMIN_PAGE_SIZE,
  }
}

// ---------------------------------------------------------------- Listings

export const ADMIN_LISTING_VIEWS = [
  { value: "pending", label: "Needs review" },
  { value: "live", label: "Live" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
  { value: "all", label: "All" },
] as const

export type AdminListingView = (typeof ADMIN_LISTING_VIEWS)[number]["value"]

export const ADMIN_LISTING_SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "popular", label: "Most viewed" },
] as const

export type AdminListingSort = (typeof ADMIN_LISTING_SORTS)[number]["value"]

export type AdminListingsFilters = {
  q?: string
  status: AdminListingView
  /** Category slug. */
  category?: string
  /** Seller user id. */
  seller?: string
  featured: boolean
  sort: AdminListingSort
  page: number
}

export function parseAdminListingsFilters(
  params: RawSearchParams
): AdminListingsFilters {
  const category = pick(params.category)?.toLowerCase()
  const seller = pick(params.seller)
  return {
    q: parseQuery(params.q),
    status: oneOf(ADMIN_LISTING_VIEWS, params.status, "pending"),
    category: category && isCategorySlug(category) ? category : undefined,
    seller: seller && isObjectId(seller) ? seller : undefined,
    featured: pick(params.featured) === "1",
    sort: oneOf(ADMIN_LISTING_SORTS, params.sort, "newest"),
    page: parsePage(params.page),
  }
}

export function adminListingsHref(
  filters: AdminListingsFilters,
  patch: Partial<AdminListingsFilters> = {}
): string {
  const next = { ...filters, page: 1, ...patch }
  return hrefWith(ADMIN_LISTINGS_PATH, {
    q: next.q,
    status: next.status !== "pending" && next.status,
    category: next.category,
    seller: next.seller,
    featured: next.featured && "1",
    sort: next.sort !== "newest" && next.sort,
    page: next.page > 1 && next.page,
  })
}

/** All listings of one seller, from the sellers and user pages. */
export function sellerListingsHref(sellerId: string): string {
  return hrefWith(ADMIN_LISTINGS_PATH, { status: "all", seller: sellerId })
}

/** All listings filed under one category, from the categories page. */
export function categoryListingsHref(slug: string): string {
  return hrefWith(ADMIN_LISTINGS_PATH, { status: "all", category: slug })
}

export function adminListingsApiQuery(filters: AdminListingsFilters) {
  return {
    q: filters.q,
    status: filters.status === "all" ? undefined : filters.status,
    category: filters.category,
    seller: filters.seller,
    featured: filters.featured ? true : undefined,
    sort: filters.sort,
    page: filters.page,
    limit: ADMIN_PAGE_SIZE,
  }
}

/** Stable Suspense key for a filter object. */
export function filtersKey(filters: object): string {
  return JSON.stringify(filters)
}

// -------------------------------------------------------------- Categories

/** Item of `GET /admin/categories` (server module S4): hidden ones too. */
export type AdminCategory = {
  _id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  isActive: boolean
  /** Listings filed under it, any status (deleted ones excluded). */
  listingCount: number
  /** Of those, the ones live on the marketplace. */
  liveCount: number
  createdAt: string
  updatedAt: string
}

export const CATEGORY_VIEWS = [
  { value: "all", label: "All" },
  { value: "active", label: "Shown" },
  { value: "hidden", label: "Hidden" },
] as const

export type CategoryView = (typeof CATEGORY_VIEWS)[number]["value"]

export function parseCategoryView(params: RawSearchParams): CategoryView {
  return oneOf(CATEGORY_VIEWS, params.view, "all")
}

export function adminCategoriesHref(view: CategoryView): string {
  return hrefWith(ADMIN_CATEGORIES_PATH, { view: view !== "all" && view })
}

export function inCategoryView(
  view: CategoryView,
  category: Pick<AdminCategory, "isActive">
): boolean {
  if (view === "active") return category.isActive
  if (view === "hidden") return !category.isActive
  return true
}

// ------------------------------------------------------------------ Orders

/**
 * Item of `GET /admin/orders` and `GET /admin/orders/:id` (S10/S11): any
 * buyer's order, with `buyer` and `seller` (emails included). The details
 * read adds `payment` and, once refunded, the admin's reason.
 */
export type AdminOrder = Order & { refundReason?: string | null }

export const ADMIN_ORDER_VIEWS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Awaiting payment" },
  { value: "confirmed", label: "To ship" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
] as const satisfies readonly { value: OrderStatus | "all"; label: string }[]

export type AdminOrderView = (typeof ADMIN_ORDER_VIEWS)[number]["value"]

export const ADMIN_PAYMENT_FILTERS = [
  { value: "all", label: "Any payment" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "failed", label: "Payment failed" },
  { value: "refunded", label: "Refunded" },
] as const satisfies readonly { value: PaymentStatus | "all"; label: string }[]

export type AdminPaymentFilter = (typeof ADMIN_PAYMENT_FILTERS)[number]["value"]

export type AdminOrdersFilters = {
  /** Order id, its 8-character reference, or a buyer's/seller's name or email. */
  q?: string
  status: AdminOrderView
  payment: AdminPaymentFilter
  /** Placed on or after this day, `YYYY-MM-DD`. */
  from?: string
  /** Placed on or before this day, `YYYY-MM-DD`. */
  to?: string
  page: number
}

/** A real calendar day as `YYYY-MM-DD`, else undefined. */
function parseDay(value: string | string[] | undefined): string | undefined {
  const raw = pick(value)
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return undefined
  const date = new Date(`${raw}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(raw)
    ? raw
    : undefined
}

export function parseAdminOrdersFilters(
  params: RawSearchParams
): AdminOrdersFilters {
  let from = parseDay(params.from)
  let to = parseDay(params.to)
  // A range typed backwards still means the days between the two.
  if (from && to && from > to) [from, to] = [to, from]
  return {
    q: parseQuery(params.q),
    status: oneOf(ADMIN_ORDER_VIEWS, params.status, "all"),
    payment: oneOf(ADMIN_PAYMENT_FILTERS, params.payment, "all"),
    from,
    to,
    page: parsePage(params.page),
  }
}

export function adminOrdersHref(
  filters: AdminOrdersFilters,
  patch: Partial<AdminOrdersFilters> = {}
): string {
  const next = { ...filters, page: 1, ...patch }
  return hrefWith(ADMIN_ORDERS_PATH, {
    q: next.q,
    status: next.status !== "all" && next.status,
    payment: next.payment !== "all" && next.payment,
    from: next.from,
    to: next.to,
    page: next.page > 1 && next.page,
  })
}

/** Every order placed by, or sold by, one account. */
export function userOrdersHref(query: string): string {
  return hrefWith(ADMIN_ORDERS_PATH, { q: query })
}

/** Query for `GET /admin/orders`. Days are Bangladesh time (UTC+6). */
export function adminOrdersApiQuery(filters: AdminOrdersFilters) {
  return {
    q: filters.q?.replace(/^#/, ""),
    status: filters.status === "all" ? undefined : filters.status,
    paymentStatus: filters.payment === "all" ? undefined : filters.payment,
    from: filters.from,
    to: filters.to,
    page: filters.page,
    limit: ADMIN_PAGE_SIZE,
  }
}

// ------------------------------------------------------------ Transactions

export type TransactionStatus = "pending" | "paid" | "failed" | "refunded"

/** Item of `GET /admin/payments` (S11): one payment attempt. */
export type AdminTransaction = {
  _id: string
  /** `TXN-YYYYMMDD-XXXXXX`. */
  transactionId: string
  orderId: string
  amount: number
  currency: string
  /** Stripe's payment method type, e.g. `card`. */
  method: string
  status: TransactionStatus
  createdAt: string
  /** The listing title as ordered. */
  listingTitle: string | null
  buyer: { _id: string; name: string; email?: string | null } | null
  seller: {
    _id: string
    name: string
    businessName?: string | null
  } | null
}

/** `GET /admin/payments/summary` (S11), all amounts in Taka. */
export type PaymentsSummary = {
  /** Paid and not refunded, all time. */
  revenue: number
  paidCount: number
  refundedAmount: number
  refundedCount: number
  /** Paid and not refunded since the 1st of this month (Bangladesh time). */
  monthRevenue: number
  monthCount: number
  failedCount: number
}

export const ADMIN_TRANSACTION_VIEWS = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
] as const satisfies readonly {
  value: TransactionStatus | "all"
  label: string
}[]

export type AdminTransactionView =
  (typeof ADMIN_TRANSACTION_VIEWS)[number]["value"]

export type AdminTransactionsFilters = {
  /** Transaction id, order id or reference, or a buyer's/seller's name. */
  q?: string
  status: AdminTransactionView
  page: number
}

export function parseAdminTransactionsFilters(
  params: RawSearchParams
): AdminTransactionsFilters {
  return {
    q: parseQuery(params.q),
    status: oneOf(ADMIN_TRANSACTION_VIEWS, params.status, "all"),
    page: parsePage(params.page),
  }
}

export function adminTransactionsHref(
  filters: AdminTransactionsFilters,
  patch: Partial<AdminTransactionsFilters> = {}
): string {
  const next = { ...filters, page: 1, ...patch }
  return hrefWith(ADMIN_TRANSACTIONS_PATH, {
    q: next.q,
    status: next.status !== "all" && next.status,
    page: next.page > 1 && next.page,
  })
}

export function adminTransactionsApiQuery(filters: AdminTransactionsFilters) {
  return {
    q: filters.q?.replace(/^#/, ""),
    status: filters.status === "all" ? undefined : filters.status,
    page: filters.page,
    limit: ADMIN_PAGE_SIZE,
  }
}

// ----------------------------------------------------------------- Reviews

/** Item of `GET /admin/reviews` (S12). */
export type AdminReview = {
  _id: string
  orderId: string
  rating: number
  comment: string
  createdAt: string
  /** The order's snapshot; the title is missing if the order is gone. */
  listing: { _id: string; title?: string; image?: string | null } | null
  reviewer: { _id: string; name: string; email: string } | null
  seller: { _id: string; name: string; businessName: string | null } | null
}

/** The reviews page has no filters, only `?page=`. */
export function parseAdminPage(params: RawSearchParams): number {
  return parsePage(params.page)
}

export function adminReviewsHref(page: number): string {
  return hrefWith(ADMIN_REVIEWS_PATH, { page: page > 1 && page })
}

/** `card` → "Card". Stripe's method types are lowercase words. */
export function paymentMethodLabel(method: string): string {
  const words = method.replace(/_/g, " ").trim()
  return words ? words[0].toUpperCase() + words.slice(1) : "Unknown"
}
