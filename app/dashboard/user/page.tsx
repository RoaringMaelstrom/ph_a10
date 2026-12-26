import type { Metadata } from "next"
import { ShoppingBag } from "lucide-react"

import { requireRole } from "@/lib/dal"

import { OverviewPlaceholder } from "../_components/overview-placeholder"

export const metadata: Metadata = { title: "Overview" }

export default async function UserDashboardPage() {
  const user = await requireRole("user")

  return (
    <OverviewPlaceholder
      icon={ShoppingBag}
      eyebrow="Buyer dashboard"
      title={`Welcome, ${user.name.split(/\s+/)[0]}`}
      description="Track your orders, manage your wishlist and review sellers you've bought from."
    />
  )
}
