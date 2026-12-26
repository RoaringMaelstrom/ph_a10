import { z } from "zod"

import {
  imageFileSchema,
  PROFILE_IMAGE_MAX_BYTES,
} from "@/lib/validations/image"

/**
 * Auth validation shared by the register/login forms and the BetterAuth
 * server hooks, so the same rules apply on both sides.
 */

export const ACCOUNT_TYPES = ["buy", "sell"] as const
export type AccountType = (typeof ACCOUNT_TYPES)[number]

export const USER_ROLES = ["user", "seller", "admin"] as const
export type UserRole = (typeof USER_ROLES)[number]

export const SELLER_STATUSES = ["pending", "approved", "rejected"] as const
export type SellerStatus = (typeof SELLER_STATUSES)[number]

export const PASSWORD_MIN_LENGTH = 6
export const PASSWORD_MAX_LENGTH = 128

export const passwordSchema = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Password must be at least ${PASSWORD_MIN_LENGTH} characters`
  )
  .max(
    PASSWORD_MAX_LENGTH,
    `Password must be at most ${PASSWORD_MAX_LENGTH} characters`
  )
  .regex(/[A-Z]/, "Password needs at least one uppercase letter")
  .regex(/[a-z]/, "Password needs at least one lowercase letter")

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"))

export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 60

/** A person's display name: sign-up and the profile page. */
export const nameSchema = z
  .string()
  .trim()
  .min(NAME_MIN_LENGTH, `Name must be at least ${NAME_MIN_LENGTH} characters`)
  .max(NAME_MAX_LENGTH, `Name must be at most ${NAME_MAX_LENGTH} characters`)

export const accountTypeSchema = z.enum(ACCOUNT_TYPES, {
  error: "Choose whether you want to buy or sell",
})

/** What the server accepts on POST /api/auth/sign-up/email. */
export const signUpBodySchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  image: z.url("Profile image must be a valid URL").optional().nullable(),
  accountType: accountTypeSchema,
})

export type SignUpBody = z.infer<typeof signUpBodySchema>

/**
 * What the server accepts on POST /api/auth/update-user (the register page
 * saves the uploaded photo this way). Phone, address and business details
 * are not BetterAuth inputs: the profile page saves them through the API.
 */
export const updateUserBodySchema = z.object({
  name: nameSchema.optional(),
  image: z.url("Profile image must be a valid URL").nullable().optional(),
})

/**
 * The register form: the sign-up body plus fields that never leave the
 * browser as-is (password confirmation, and the photo, which is uploaded to
 * Cloudinary and sent as a URL).
 */
export const registerFormSchema = signUpBodySchema
  .omit({ image: true })
  .extend({
    confirmPassword: z.string().min(1, "Confirm your password"),
    image: imageFileSchema(PROFILE_IMAGE_MAX_BYTES).optional(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  })

export type RegisterFormInput = z.input<typeof registerFormSchema>
export type RegisterFormValues = z.output<typeof registerFormSchema>

/** Live checklist shown under the password field. */
export const PASSWORD_RULES = [
  {
    id: "length",
    label: `At least ${PASSWORD_MIN_LENGTH} characters`,
    test: (value: string) => value.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: "upper",
    label: "One uppercase letter",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    id: "lower",
    label: "One lowercase letter",
    test: (value: string) => /[a-z]/.test(value),
  },
] as const

export const signInBodySchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
})

export type SignInBody = z.infer<typeof signInBodySchema>

/** The login form. `rememberMe: false` = the session ends with the browser. */
export const loginFormSchema = signInBodySchema.extend({
  rememberMe: z.boolean(),
})

export type LoginFormInput = z.input<typeof loginFormSchema>
export type LoginFormValues = z.output<typeof loginFormSchema>
