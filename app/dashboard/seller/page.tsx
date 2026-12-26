import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ClipboardList, Package, Plus } from "lucide-react"

import {
  OverviewHeader,
  OverviewSkeleton,
} from "@/components/stats/overview-sections"
import { Button } from "@/components/ui/button"
import { requireApprovedSeller } from "@/lib/dal"
import { SELLER_SALES_PATH } from "@/lib/orders"
import { NEW_LISTING_PATH, SELLER_LISTINGS_PATH } from "@/lib/seller"

import { SellerOverview } from "./_components/seller-overview"

export const metadata: Metadata = { title: "Seller overview" }

export default async function SellerDashboardPage() {
  const user = await requireApprovedSeller()

  return (
    <div className="flex flex-col gap-8">
      <OverviewHeader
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
      </OverviewHeader>

      <Suspense fallback={<OverviewSkeleton tiles={6} rows={[2, 1, 1]} />}>
        <SellerOverview />
      </Suspense>
    </div>
  )
}
