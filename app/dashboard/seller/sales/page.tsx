import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ShoppingBag } from "lucide-react"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { FilterTabs } from "@/components/filter-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import { Button } from "@/components/ui/button"
import { requireApprovedSeller } from "@/lib/dal"
import {
  parseSalesFilters,
  SALES_TABS,
  salesHref,
  SELLER_PURCHASES_PATH,
} from "@/lib/orders"
import { SELLER_HOME } from "@/lib/seller"

import { SalesResults } from "./_components/sales-results"

export const metadata: Metadata = { title: "My sales" }

export default async function MySalesPage({
  searchParams,
}: PageProps<"/dashboard/seller/sales">) {
  await requireApprovedSeller()
  const filters = parseSalesFilters(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: SELLER_HOME },
            { label: "My sales" },
          ]}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold">My sales</h1>
            <p className="max-w-2xl text-muted-foreground">
              Orders for your listings. Ship paid orders promptly and mark them
              as shipped so buyers know they’re on the way.
            </p>
          </div>
          <Button
            size="lg"
            variant="outline"
            className="self-start sm:self-auto"
            nativeButton={false}
            render={<Link href={SELLER_PURCHASES_PATH} />}
          >
            <ShoppingBag data-icon="inline-start" />
            My purchases
          </Button>
        </div>
      </div>

      <FilterTabs
        label="Filter by status"
        tabs={SALES_TABS.map((tab) => ({
          label: tab.label,
          href: salesHref({ status: tab.value }),
          active: tab.value === filters.status,
        }))}
      />

      <Suspense
        key={`${filters.status}:${filters.page}`}
        fallback={<TableSkeleton />}
      >
        <SalesResults filters={filters} />
      </Suspense>
    </div>
  )
}
