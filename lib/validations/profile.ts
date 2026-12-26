import { z } from "zod"

import { nameSchema } from "@/lib/validations/auth"
import { ADDRESS_LINE_MAX } from "@/lib/validations/checkout"
import type { SingleImageItem } from "@/lib/validations/image"
import {
  bdMobileSchema,
  businessDescriptionSchema,
  businessNameSchema,
  optionalBdMobileSchema,
} from "@/lib/validations/seller-application"

/**
 * The profile page. The Express API applies the same rules on
 * PATCH /users/me. The address fills in the checkout's address line, so it
 * has the same limit.
 */

export const PROFILE_ADDRESS_MAX = ADDRESS_LINE_MAX

/** The profile photo in the form: it uploads as soon as it is picked. */
export type ProfileAvatarItem = SingleImageItem

export type ProfileFormInput = {
  avatar: ProfileAvatarItem | null
  name: string
  phone: string
  address: string
  businessName: string
  businessDescription: string
}

export type ProfileFormValues = {
  image: string | null
  name: string
  phone: string | null
  address: string | null
  businessName: string
  businessDescription: string
}

const avatarSchema = z
  .custom<ProfileAvatarItem | null>()
  .superRefine((item, ctx) => {
    if (item?.status === "uploading") {
      ctx.addIssue({
        code: "custom",
        message: "Wait for your photo to finish uploading",
      })
    } else if (item?.status === "error") {
      ctx.addIssue({
        code: "custom",
        message: "Retry or remove the photo that failed to upload",
      })
    }
  })
  .transform((item) => item?.url ?? null)

const addressSchema = z
  .string()
  .trim()
  .max(PROFILE_ADDRESS_MAX, `Keep it under ${PROFILE_ADDRESS_MAX} characters`)
  .transform((value) => value || null)

const personalShape = {
  avatar: avatarSchema,
  name: nameSchema,
  phone: optionalBdMobileSchema(),
  address: addressSchema,
  // Not part of this form: kept as typed and never sent.
  businessName: z.string(),
  businessDescription: z.string(),
}

/** Buyers, admins and sellers who aren't approved yet. */
const personalSchema = z
  .object(personalShape)
  .transform(({ avatar, ...rest }) => ({ ...rest, image: avatar }))

/**
 * Approved sellers also edit their shop, and need a mobile number our team
 * can reach (they gave one when they applied).
 */
const sellerSchema = z
  .object({
    ...personalShape,
    phone: bdMobileSchema("Sellers need a mobile number our team can reach"),
    businessName: businessNameSchema,
    businessDescription: businessDescriptionSchema,
  })
  .transform(({ avatar, ...rest }) => ({ ...rest, image: avatar }))

export function profileFormSchema(
  business: boolean
): z.ZodType<ProfileFormValues, ProfileFormInput> {
  return business ? sellerSchema : personalSchema
}

/**
 * Body of PATCH /users/me. `image` is left out when the photo didn't change
 * (a Google photo isn't a Cloudinary URL, so it can't be sent back);
 * `null` removes it. The business fields are only sent by approved sellers.
 */
export type ProfileUpdateBody = {
  name: string
  phone: string | null
  address: string | null
  image?: string | null
  businessName?: string
  businessDescription?: string
}
