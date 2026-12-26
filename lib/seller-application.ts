/** Seller applications (become-a-seller flow). Shared by server and client. */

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
  /** Cloudinary URL of the NID, passport or trade licence photo. */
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
