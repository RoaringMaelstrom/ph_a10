import { z } from "zod"

import { LISTING_CONDITIONS, type ListingCondition } from "@/lib/listings"

/** Rules for the seller listing form. The Express API applies the same ones. */

export const LISTING_TITLE_MAX = 100
export const LISTING_DESCRIPTION_MIN = 20
export const LISTING_DESCRIPTION_MAX = 2000
export const LISTING_PRICE_MAX = 10_000_000
export const LISTING_IMAGES_MAX = 5
export const LISTING_IMAGE_MAX_BYTES = 5 * 1024 * 1024 // 5 MB

const conditionValues = LISTING_CONDITIONS.map((item) => item.value) as [
  ListingCondition,
  ...ListingCondition[],
]

/**
 * A photo in the form. New photos upload as soon as they're picked, so a
 * tile can still be uploading (or have failed) when the seller submits.
 */
export type ListingImageItem = {
  key: string
  status: "uploading" | "done" | "error"
  /** Cloudinary URL once uploaded (or the saved URL when editing). */
  url?: string
  /** Local blob preview for a new pick. */
  preview?: string
  file?: File
  error?: string
}

const imagesSchema = z
  .array(z.custom<ListingImageItem>())
  .superRefine((items, ctx) => {
    if (items.length === 0) {
      ctx.addIssue({ code: "custom", message: "Add at least one photo" })
    } else if (items.length > LISTING_IMAGES_MAX) {
      ctx.addIssue({
        code: "custom",
        message: `You can add up to ${LISTING_IMAGES_MAX} photos`,
      })
    } else if (items.some((item) => item.status === "uploading")) {
      ctx.addIssue({
        code: "custom",
        message: "Wait for your photos to finish uploading",
      })
    } else if (items.some((item) => item.status === "error")) {
      ctx.addIssue({
        code: "custom",
        message: "Remove or retry the photos that failed to upload",
      })
    }
  })
  .transform((items) => items.map((item) => item.url as string))

export const listingFormSchema = z.object({
  images: imagesSchema,
  title: z
    .string()
    .trim()
    .min(5, "Give your listing a title of at least 5 characters")
    .max(
      LISTING_TITLE_MAX,
      `Keep the title under ${LISTING_TITLE_MAX} characters`
    ),
  // The select starts empty (""), which never passes.
  category: z.string().min(1, "Choose a category"),
  condition: z
    .union([z.literal(""), z.enum(conditionValues)])
    .pipe(z.enum(conditionValues, { error: "Choose the item’s condition" })),
  description: z
    .string()
    .trim()
    .min(
      LISTING_DESCRIPTION_MIN,
      `Describe the item in at least ${LISTING_DESCRIPTION_MIN} characters`
    )
    .max(
      LISTING_DESCRIPTION_MAX,
      `Keep the description under ${LISTING_DESCRIPTION_MAX} characters`
    ),
  // Typed as text so "1,500" and an empty box get a clear message.
  price: z
    .string()
    .trim()
    .min(1, "Enter a price")
    .transform((value) => value.replace(/,/g, ""))
    .pipe(
      z
        .string()
        .regex(/^\d+$/, "Use whole taka, digits only")
        .transform(Number)
        .pipe(
          z
            .number()
            .positive("Price must be more than ৳0")
            .max(LISTING_PRICE_MAX, "Price must be ৳1,00,00,000 or less")
        )
    ),
  location: z
    .string()
    .trim()
    .min(2, "Enter where the item is, e.g. Dhanmondi, Dhaka")
    .max(80, "Keep the location under 80 characters"),
})

export type ListingFormInput = z.input<typeof listingFormSchema>
/** Request body for POST /listings and PATCH /listings/:id. */
export type ListingFormValues = z.output<typeof listingFormSchema>
