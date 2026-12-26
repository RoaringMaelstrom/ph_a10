import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { ErrorState } from "@/components/error-state"
import { dashboardPathFor } from "@/lib/auth-redirect"
import { requireUser } from "@/lib/dal"
import { getMySellerApplication } from "@/lib/data/seller-application"
import { SELLER_HOME } from "@/lib/seller"
import type { SellerApplication } from "@/lib/seller-application"

import { SellerApplicationView } from "./_components/seller-application-view"

export const metadata: Metadata = { title: "Become a seller" }

/**
 * One page for every step of becoming a seller: buyers apply here, Sell
 * sign-ups finish their application here, and pending or rejected sellers
 * are sent here by requireApprovedSeller(). Approved sellers move on.
 */
export default async function BecomeSellerPage() {
  const user = await requireUser()
  if (user.role === "admin") redirect(dashboardPathFor(user.role))
  if (user.role === "seller" && user.sellerStatus === "approved") {
    redirect(SELLER_HOME)
  }

  let application: SellerApplication | null
  try {
    application = await getMySellerApplication()
  } catch (error) {
    console.error("Failed to load the seller application", error)
    return (
      <ErrorState
        title="We couldn’t load your application"
        description="The marketplace server didn’t respond. Your details are safe, so try again in a moment."
      />
    )
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      {user.role === "user" && (
        <Breadcrumbs
          items={[
            { label: "Buyer dashboard", href: dashboardPathFor(user.role) },
            { label: "Become a seller" },
          ]}
        />
      )}
      <SellerApplicationView
        initialApplication={application}
        phone={user.phone ?? ""}
      />
    </div>
  )
}
