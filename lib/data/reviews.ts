import "server-only"

import { api, ApiError, type PaginationMeta } from "@/lib/api"
import { REVIEWS_PER_PAGE, type Review } from "@/lib/reviews"
import { getApiToken } from "@/lib/session"

export type MyReviewsPage = { reviews: Review[]; meta: PaginationMeta }

/** A page of the reviews the signed-in user wrote, newest first. */
export async function getMyReviews(page: number): Promise<MyReviewsPage> {
  const token = await getApiToken()
  if (!token) throw new ApiError(401, "Please log in to continue")
  const { data, meta } = await api.get<Review[]>("/reviews/mine", {
    auth: token,
    query: { page, limit: REVIEWS_PER_PAGE },
  })
  return {
    reviews: data,
    meta: meta ?? {
      page,
      limit: REVIEWS_PER_PAGE,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  }
}
