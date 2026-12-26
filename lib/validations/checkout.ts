import { z } from "zod"

import { bdMobileSchema } from "@/lib/validations/seller-application"

/** Shipping details on the checkout page. The Express API applies the same rules. */

export const FULL_NAME_MAX = 80
export const ADDRESS_LINE_MAX = 160
export const CITY_MAX = 60
export const DELIVERY_NOTE_MAX = 300

/** Empty optional fields are sent as null, not "". */
const optionalText = (schema: z.ZodString) =>
  z
    .string()
    .trim()
    .transform((value) => value || null)
    .pipe(schema.nullable())

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter the name of the person receiving the item")
    .max(FULL_NAME_MAX, `Keep it under ${FULL_NAME_MAX} characters`),
  phone: bdMobileSchema("Enter a mobile number the courier can call"),
  addressLine: z
    .string()
    .trim()
    .min(8, "Enter the house, road and area")
    .max(ADDRESS_LINE_MAX, `Keep it under ${ADDRESS_LINE_MAX} characters`),
  city: z
    .string()
    .trim()
    .min(2, "Enter the city or district")
    .max(CITY_MAX, `Keep it under ${CITY_MAX} characters`),
  postalCode: optionalText(
    z.string().regex(/^\d{4}$/, "Postcodes in Bangladesh have 4 digits")
  ),
  note: optionalText(
    z
      .string()
      .max(DELIVERY_NOTE_MAX, `Keep it under ${DELIVERY_NOTE_MAX} characters`)
  ),
})

export type ShippingAddressInput = z.input<typeof shippingAddressSchema>
/** `shippingAddress` in the body of POST /orders. */
export type ShippingAddressBody = z.output<typeof shippingAddressSchema>
