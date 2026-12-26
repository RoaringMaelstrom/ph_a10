import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Star } from "lucide-react"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { BuyerOrdersResults } from "@/components/orders/buyer-orders-results"
import { BuyerOrdersTabs } from "@/components/orders/buyer-orders-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import { Button } from "@/components/ui/button"
import { requireRole } from "@/lib/dal"
import {
  BUYER_HOME,
  BUYER_ORDERS_PATH,
  parseBuyerOrdersFilters,
} from "@/lib/orders"
import { MY_REVIEWS_PATH } from "@/lib/reviews"

export const metadata: Metadata = { title: "My orders" }

export default async function MyOrdersPage({
  searchParams,
}: PageProps<"/dashboard/user/orders">) {
  await requireRole("user")
  const filters = parseBuyerOrdersFilters(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: BUYER_HOME },
            { label: "My orders" },
          ]}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold">My orders</h1>
            <p className="max-w-2xl text-muted-foreground">
              Follow your purchases from payment to delivery, confirm what
              arrived and review the sellers.
            </p>
          </div>
          <Button
            size="lg"
            variant="outline"
            className="self-start sm:self-auto"
            nativeButton={false}
            render={<Link href={MY_REVIEWS_PATH} />}
          >
            <Star data-icon="inline-start" />
            My reviews
          </Button>
        </div>
      </div>

      <BuyerOrdersTabs basePath={BUYER_ORDERS_PATH} current={filters.status} />

      <Suspense
        key={`${filters.status}:${filters.page}`}
        fallback={<TableSkeleton />}
      >
        <BuyerOrdersResults filters={filters} basePath={BUYER_ORDERS_PATH} />
      </Suspense>
    </div>
  )
}
