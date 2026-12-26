import type { Metadata } from "next"
import { Store } from "lucide-react"

import { requireApprovedSeller } from "@/lib/dal"

import { OverviewPlaceholder } from "../_components/overview-placeholder"

export const metadata: Metadata = { title: "Seller overview" }

export default async function SellerDashboardPage() {
  const user = await requireApprovedSeller()

  return (
    <OverviewPlaceholder
      icon={Store}
      eyebrow="Seller dashboard"
      title={`Welcome, ${user.name.split(/\s+/)[0]}`}
      description="Manage your listings, ship orders and follow your sales."
    />
  )
}
