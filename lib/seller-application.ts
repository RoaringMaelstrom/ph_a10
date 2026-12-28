/** Seller applications (become-a-seller flow). Shared by server and client. */

import { dashboardPathFor } from "@/lib/auth-redirect"
import { NEW_LISTING_PATH, SELLER_SUSPENDED_PATH } from "@/lib/seller"
import type { UserRole } from "@/lib/validations/auth"

export const BECOME_SELLER_PATH = "/dashboard/become-seller"

/** How often a submitted application re-checks its status while pending. */
export const APPLICATION_POLL_MS = 15_000

export type SellerApplicationStatus = "pending" | "approved" | "rejected"

/** Response item of GET /seller-applications/me (server module S8). */
export type SellerApplication = {
  _id: string
  status: SellerApplicationStatus
  businessName: string | null
  businessDescription: string | null
  phone: string | null
  /**
   * Reference to the NID, passport or trade licence photo. It isn't a link:
   * open the document with `sellerDocumentHref`.
   */
  nidOrDocument: string | null
  rejectionReason: string | null
  /** `registration` = created by a Sell sign-up, details still to come. */
  source: "registration" | "application"
  /** Null until the applicant sends their details. */
  submittedAt: string | null
  reviewedAt: string | null
  createdAt: string
  updatedAt: string
}

/** Opens the application's document, for the applicant and admins only. */
export function sellerDocumentHref(
  application: Pick<SellerApplication, "_id">
): string {
  return `/api/seller-documents/${encodeURIComponent(application._id)}`
}

/**
 * Where the applicant is in the flow:
 * - `new`: never applied
 * - `draft`: signed up to sell but hasn't sent their details yet
 * - `pending` / `rejected` / `approved`: submitted and (maybe) reviewed
 */
export type ApplicationStage = "new" | "draft" | SellerApplicationStatus

export function applicationStage(
  application: SellerApplication | null
): ApplicationStage {
  if (!application) return "new"
  if (application.status === "pending" && !application.submittedAt) {
    return "draft"
  }
  return application.status
}

/**
 * Where a "Start Selling" button leads. Visitors sign up with selling
 * preselected, approved sellers open the listing form, suspended sellers see
 * why they can't list and other signed-in users see their application.
 * Admins don't sell, so they go to their dashboard.
 */
export function startSellingHref(
  user: {
    role?: UserRole | string | null
    sellerStatus?: string | null
    isSuspended?: boolean | null
  } | null
): string {
  if (!user) return "/register?type=sell"
  if (user.role === "admin") return dashboardPathFor(user.role)
  if (user.role === "seller" && user.sellerStatus === "approved") {
    return user.isSuspended ? SELLER_SUSPENDED_PATH : NEW_LISTING_PATH
  }
  return BECOME_SELLER_PATH
}
