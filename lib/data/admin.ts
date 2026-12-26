import "server-only"

import { cache } from "react"

import {
  ADMIN_PAGE_SIZE,
  adminListingsApiQuery,
  adminSellersApiQuery,
  adminUsersApiQuery,
  type AdminCategory,
  type AdminListing,
  type AdminListingsFilters,
  type AdminSeller,
  type AdminSellersFilters,
  type AdminUser,
  type AdminUserDetails,
  type AdminUsersFilters,
} from "@/lib/admin"
import { api, ApiError, type PaginationMeta, type QueryParams } from "@/lib/api"
import { isObjectId } from "@/lib/listings"
import { getApiToken } from "@/lib/session"

/**
 * Admin reads. Every endpoint needs an admin JWT; the API reloads the
 * caller from MongoDB and answers 403 for anyone else.
 */

async function requireToken(): Promise<string> {
  const token = await getApiToken()
  if (!token) throw new ApiError(401, "Please log in to continue")
  return token
}

export type AdminPage<T> = { rows: T[]; meta: PaginationMeta }

async function getPage<T>(
  path: string,
  query: QueryParams & { page: number }
): Promise<AdminPage<T>> {
  const token = await requireToken()
  const { data, meta } = await api.get<T[]>(path, { auth: token, query })
  return {
    rows: data,
    meta: meta ?? {
      page: query.page,
      limit: ADMIN_PAGE_SIZE,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  }
}

export function getAdminUsers(filters: AdminUsersFilters) {
  return getPage<AdminUser>("/admin/users", adminUsersApiQuery(filters))
}

export function getAdminSellers(filters: AdminSellersFilters) {
  return getPage<AdminSeller>("/admin/sellers", adminSellersApiQuery(filters))
}

export function getAdminListings(filters: AdminListingsFilters) {
  return getPage<AdminListing>(
    "/admin/listings",
    adminListingsApiQuery(filters)
  )
}

/** One buyer or seller with their orders, or null (admins included). */
export const getAdminUser = cache(
  async (id: string): Promise<AdminUserDetails | null> => {
    if (!isObjectId(id)) return null
    const token = await requireToken()
    try {
      const { data } = await api.get<AdminUserDetails>(`/admin/users/${id}`, {
        auth: token,
      })
      return data
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  }
)

/** Every category, hidden ones too, with how many listings use each. */
export async function getAdminCategories(): Promise<AdminCategory[]> {
  const token = await requireToken()
  const { data } = await api.get<AdminCategory[]>("/admin/categories", {
    auth: token,
  })
  return data
}
