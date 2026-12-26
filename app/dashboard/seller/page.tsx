import type { Metadata } from "next"
import Link from "next/link"
import { ClipboardList, Package, Plus, Store } from "lucide-react"

import { Button } from "@/components/ui/button"
import { requireApprovedSeller } from "@/lib/dal"
import { SELLER_SALES_PATH } from "@/lib/orders"
import { NEW_LISTING_PATH, SELLER_LISTINGS_PATH } from "@/lib/seller"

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
    >
      <Button
        size="lg"
        nativeButton={false}
        render={<Link href={NEW_LISTING_PATH} />}
      >
        <Plus data-icon="inline-start" />
        List an item
      </Button>
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={SELLER_LISTINGS_PATH} />}
      >
        <Package data-icon="inline-start" />
        My listings
      </Button>
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={SELLER_SALES_PATH} />}
      >
        <ClipboardList data-icon="inline-start" />
        My sales
      </Button>
    </OverviewPlaceholder>
  )
}
