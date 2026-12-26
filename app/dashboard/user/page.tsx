import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Search, ShoppingBag, Star, Store } from "lucide-react"

import {
  OverviewHeader,
  OverviewSkeleton,
} from "@/components/stats/overview-sections"
import { Button } from "@/components/ui/button"
import { requireRole } from "@/lib/dal"
import { BUYER_ORDERS_PATH } from "@/lib/orders"
import { MY_REVIEWS_PATH } from "@/lib/reviews"
import { BECOME_SELLER_PATH } from "@/lib/seller-application"

import { UserOverview } from "./_components/user-overview"

export const metadata: Metadata = { title: "Overview" }

export default async function UserDashboardPage() {
  const user = await requireRole("user")

  return (
    <div className="flex flex-col gap-8">
      <OverviewHeader
        eyebrow="Buyer dashboard"
        title={`Welcome, ${user.name.split(/\s+/)[0]}`}
        description="Track your orders, manage your wishlist and review sellers you've bought from."
      >
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/listings" />}
        >
          <Search data-icon="inline-start" />
          Browse listings
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={BUYER_ORDERS_PATH} />}
        >
          <ShoppingBag data-icon="inline-start" />
          My orders
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={MY_REVIEWS_PATH} />}
        >
          <Star data-icon="inline-start" />
          My reviews
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={BECOME_SELLER_PATH} />}
        >
          <Store data-icon="inline-start" />
          Become a seller
        </Button>
      </OverviewHeader>

      <Suspense fallback={<OverviewSkeleton tiles={4} rows={[2, 2]} />}>
        <UserOverview />
      </Suspense>
    </div>
  )
}
