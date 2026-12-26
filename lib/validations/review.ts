import { z } from "zod"

/** The Leave a review form. The Express API applies the same rules. */

export const REVIEW_COMMENT_MIN = 10
export const REVIEW_COMMENT_MAX = 1000

export const reviewSchema = z.object({
  rating: z
    .number({ error: "Choose a rating from 1 to 5 stars" })
    .int()
    .min(1, "Choose a rating from 1 to 5 stars")
    .max(5, "Choose a rating from 1 to 5 stars"),
  comment: z
    .string()
    .trim()
    .min(
      REVIEW_COMMENT_MIN,
      `Tell other buyers a little more (at least ${REVIEW_COMMENT_MIN} characters)`
    )
    .max(REVIEW_COMMENT_MAX, `Keep it under ${REVIEW_COMMENT_MAX} characters`),
})

/** Form state: no rating picked yet is 0. */
export type ReviewInput = z.input<typeof reviewSchema>
export type ReviewBody = z.output<typeof reviewSchema>
