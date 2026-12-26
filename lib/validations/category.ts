import { z } from "zod"

import type { SingleImageItem } from "@/lib/validations/image"

/**
 * Admin category form. Mirror these rules in the server schema (S4): the
 * API also derives the slug from the name and keeps names unique.
 */
export const CATEGORY_NAME_MIN = 2
export const CATEGORY_NAME_MAX = 40
export const CATEGORY_DESCRIPTION_MAX = 200
export const CATEGORY_IMAGE_MAX_BYTES = 2 * 1024 * 1024 // 2 MB

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(CATEGORY_NAME_MIN, "Give the category a name")
    .max(
      CATEGORY_NAME_MAX,
      `Keep the name under ${CATEGORY_NAME_MAX} characters`
    )
    .refine(
      (name) => slugify(name) !== "",
      "Use at least one letter or number"
    ),
  description: z
    .string()
    .trim()
    .max(
      CATEGORY_DESCRIPTION_MAX,
      `Keep it under ${CATEGORY_DESCRIPTION_MAX} characters`
    ),
  image: z.custom<SingleImageItem | null>().superRefine((item, ctx) => {
    if (item?.status === "uploading") {
      ctx.addIssue({ code: "custom", message: "Wait for the image to upload" })
    } else if (item?.status === "error") {
      ctx.addIssue({
        code: "custom",
        message: "The image didn’t upload. Try again or remove it.",
      })
    }
  }),
  isActive: z.boolean(),
})

export type CategoryFormInput = z.input<typeof categoryFormSchema>
export type CategoryFormValues = z.output<typeof categoryFormSchema>

/** Body of `POST /categories` and `PATCH /categories/:id`. */
export type CategoryPayload = {
  name: string
  description: string | null
  image: string | null
  isActive: boolean
}

export function toCategoryPayload(values: CategoryFormValues): CategoryPayload {
  return {
    name: values.name.replace(/\s+/g, " "),
    description: values.description || null,
    image: values.image?.url ?? null,
    isActive: values.isActive,
  }
}

/**
 * The slug the API derives from a name (`Home & Kitchen` → `home-and-kitchen`),
 * for the address preview in the form. The server's copy is authoritative and
 * adds a suffix if the slug is taken (S4).
 */
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
