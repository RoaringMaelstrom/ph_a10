import type { SellerStatus, UserRole } from "@/lib/validations/auth"

export const USER_PROFILE_PATH = "/dashboard/user/profile"
export const SELLER_PROFILE_PATH = "/dashboard/seller/profile"
export const ADMIN_PROFILE_PATH = "/dashboard/admin/profile"

/** Each role edits its profile inside its own dashboard. */
export function profilePathFor(role: UserRole | string | null | undefined) {
  if (role === "admin") return ADMIN_PROFILE_PATH
  if (role === "seller") return SELLER_PROFILE_PATH
  return USER_PROFILE_PATH
}

/**
 * What the profile page shows and edits. Read from the session (loaded from
 * the database), and returned by PATCH /users/me after a save.
 */
export type UserProfile = {
  name: string
  email: string
  image: string | null
  phone: string | null
  address: string | null
  businessName: string | null
  businessDescription: string | null
}

type ProfileSource = {
  name: string
  email: string
  image?: string | null
  phone?: string | null
  address?: string | null
  businessName?: string | null
  businessDescription?: string | null
}

export function toUserProfile(user: ProfileSource): UserProfile {
  return {
    name: user.name,
    email: user.email,
    image: user.image || null,
    phone: user.phone || null,
    address: user.address || null,
    businessName: user.businessName || null,
    businessDescription: user.businessDescription || null,
  }
}

/** Approved sellers (paused ones included) manage their shop details here. */
export function canEditBusiness(user: {
  role?: UserRole | string | null
  sellerStatus?: SellerStatus | string | null
}): boolean {
  return user.role === "seller" && user.sellerStatus === "approved"
}
