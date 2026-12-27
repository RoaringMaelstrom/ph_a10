/** Reviews as the Express API returns them (S12). */

export const MY_REVIEWS_PATH = "/dashboard/user/reviews"
export const REVIEWS_PER_PAGE = 10

/** A buyer's review of a delivered order (`GET /reviews/mine`). */
export type Review = {
  _id: string
  orderId: string
  rating: number
  comment: string
  createdAt: string
  /** The order's snapshot, so the review still renders after a delete. */
  listing: {
    _id: string
    title: string
    image: string | null
    isDeleted?: boolean
  }
  seller: { _id: string; name: string; businessName?: string | null } | null
}

/** What each star means, shown next to the rating input. */
export const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
}

/**
 * A public review picked for the home page (`GET /reviews/testimonials`).
 * The server shortens the reviewer's name to first name + last initial.
 */
export type Testimonial = {
  _id: string
  rating: number
  comment: string
  createdAt: string
  reviewer: { name: string; image: string | null }
  listing: { title: string; category: string | null } | null
}
