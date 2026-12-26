import "server-only"

import { api, ApiError } from "@/lib/api"
import { getApiToken } from "@/lib/session"
import type { AdminStats, SellerStats, UserStats } from "@/lib/stats"

/**
 * Dashboard analytics (S13). The API builds each overview with aggregation
 * pipelines and checks the caller's role: 403 for the wrong dashboard.
 */
async function getStats<T>(path: string): Promise<T> {
  const token = await getApiToken()
  if (!token) throw new ApiError(401, "Please log in to continue")
  const { data } = await api.get<T>(path, { auth: token })
  return data
}

export function getAdminStats(): Promise<AdminStats> {
  return getStats<AdminStats>("/stats/admin")
}

export function getSellerStats(): Promise<SellerStats> {
  return getStats<SellerStats>("/stats/seller")
}

export function getUserStats(): Promise<UserStats> {
  return getStats<UserStats>("/stats/user")
}
