import { z } from "zod"

import type { SingleImageItem } from "@/lib/validations/image"

/** Rules for the become-a-seller form. The Express API applies the same ones. */

export const BUSINESS_NAME_MIN = 2
export const BUSINESS_NAME_MAX = 80
export const BUSINESS_DESCRIPTION_MIN = 30
export const BUSINESS_DESCRIPTION_MAX = 600
export const SELLER_DOCUMENT_MAX_BYTES = 5 * 1024 * 1024 // 5 MB

/** The ID document in the form: it uploads as soon as it is picked. */
export type SellerDocumentItem = SingleImageItem

const BD_MOBILE = /^01[3-9]\d{8}$/

/** "+880 1712-345678" → "01712345678". Other input is returned trimmed. */
export function normalizeBdPhone(value: string): string {
  const digits = value.replace(/[\s()-]/g, "")
  if (digits.startsWith("+880")) return digits.slice(3)
  if (digits.startsWith("880") && digits.length === 13) return digits.slice(2)
  return digits
}

/** A required Bangladeshi mobile number, normalised to `01XXXXXXXXX`. */
export function bdMobileSchema(requiredMessage: string) {
  return z
    .string()
    .trim()
    .min(1, requiredMessage)
    .transform(normalizeBdPhone)
    .refine(
      (value) => BD_MOBILE.test(value),
      "Enter a Bangladeshi mobile number, e.g. 01712 345678"
    )
}

/** An optional Bangladeshi mobile number: empty → null. */
export function optionalBdMobileSchema() {
  return z
    .string()
    .trim()
    .transform((value) => (value ? normalizeBdPhone(value) : null))
    .refine(
      (value) => value === null || BD_MOBILE.test(value),
      "Enter a Bangladeshi mobile number, e.g. 01712 345678"
    )
}

/** Shop name: the application and the seller's profile. */
export const businessNameSchema = z
  .string()
  .trim()
  .min(BUSINESS_NAME_MIN, "Enter your shop or business name")
  .max(BUSINESS_NAME_MAX, `Keep it under ${BUSINESS_NAME_MAX} characters`)

/** What the shop sells: the application and the seller's profile. */
export const businessDescriptionSchema = z
  .string()
  .trim()
  .min(
    BUSINESS_DESCRIPTION_MIN,
    `Tell us a bit more: at least ${BUSINESS_DESCRIPTION_MIN} characters`
  )
  .max(
    BUSINESS_DESCRIPTION_MAX,
    `Keep it under ${BUSINESS_DESCRIPTION_MAX} characters`
  )

const documentSchema = z
  .custom<SellerDocumentItem | null>()
  .superRefine((item, ctx) => {
    if (!item) {
      ctx.addIssue({
        code: "custom",
        message: "Upload a photo of your NID, passport or trade licence",
      })
    } else if (item.status === "uploading") {
      ctx.addIssue({
        code: "custom",
        message: "Wait for your document to finish uploading",
      })
    } else if (item.status === "error") {
      ctx.addIssue({
        code: "custom",
        message: "Retry or replace the document that failed to upload",
      })
    }
  })
  .transform((item) => item?.url as string)

export const sellerApplicationFormSchema = z
  .object({
    businessName: businessNameSchema,
    businessDescription: businessDescriptionSchema,
    phone: bdMobileSchema("Enter a mobile number we can reach you on"),
    document: documentSchema,
    confirm: z
      .boolean()
      .refine((value) => value, "Confirm your details to continue"),
  })
  .transform((values) => ({
    businessName: values.businessName,
    businessDescription: values.businessDescription,
    phone: values.phone,
    nidOrDocument: values.document,
  }))

export type SellerApplicationFormInput = z.input<
  typeof sellerApplicationFormSchema
>
/** Body of POST /seller-applications. */
export type SellerApplicationBody = z.output<typeof sellerApplicationFormSchema>
