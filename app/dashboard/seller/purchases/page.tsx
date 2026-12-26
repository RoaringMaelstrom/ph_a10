import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ClipboardList } from "lucide-react"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { BuyerOrdersResults } from "@/components/orders/buyer-orders-results"
import { BuyerOrdersTabs } from "@/components/orders/buyer-orders-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import { Button } from "@/components/ui/button"
import { requireRole } from "@/lib/dal"
import {
  parseBuyerOrdersFilters,
  SELLER_PURCHASES_PATH,
  SELLER_SALES_PATH,
} from "@/lib/orders"

import { purchasesTrail } from "./_components/purchases-trail"

export const metadata: Metadata = { title: "My purchases" }

// Sellers buy like everyone else: the same list as a buyer's My orders,
// kept in the seller dashboard next to their sales. Pending and suspended
// sellers keep access, since buying doesn't need seller approval.
export default async function MyPurchasesPage({
  searchParams,
}: PageProps<"/dashboard/seller/purchases">) {
  const user = await requireRole("seller")
  const filters = parseBuyerOrdersFilters(await searchParams)
  const canSell = user.sellerStatus === "approved" && !user.isSuspended

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Breadcrumbs items={purchasesTrail(user, false)} />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold">My purchases</h1>
            <p className="max-w-2xl text-muted-foreground">
              Things you bought from other sellers. Follow them from payment to
              delivery, confirm what arrived and review the seller.
            </p>
          </div>
          {canSell && (
            <Button
              size="lg"
              variant="outline"
              className="self-start sm:self-auto"
              nativeButton={false}
              render={<Link href={SELLER_SALES_PATH} />}
            >
              <ClipboardList data-icon="inline-start" />
              My sales
            </Button>
          )}
        </div>
      </div>

      <BuyerOrdersTabs
        basePath={SELLER_PURCHASES_PATH}
        current={filters.status}
      />

      <Suspense
        key={`${filters.status}:${filters.page}`}
        fallback={<TableSkeleton />}
      >
        <BuyerOrdersResults
          filters={filters}
          basePath={SELLER_PURCHASES_PATH}
        />
      </Suspense>
    </div>
  )
}
