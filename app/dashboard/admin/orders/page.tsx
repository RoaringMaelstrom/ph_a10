import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Wallet } from "lucide-react"

import { FilterTabs } from "@/components/filter-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import { Button } from "@/components/ui/button"
import {
  ADMIN_ORDER_VIEWS,
  ADMIN_TRANSACTIONS_PATH,
  adminOrdersHref,
  filtersKey,
  parseAdminOrdersFilters,
} from "@/lib/admin"
import { requireRole } from "@/lib/dal"

import { AdminPageHeader } from "../_components/admin-page-header"
import { AdminSearch } from "../_components/admin-search"
import { AdminOrdersResults } from "./_components/orders-results"
import { OrdersToolbar } from "./_components/orders-toolbar"

export const metadata: Metadata = { title: "Manage orders" }

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/dashboard/admin/orders">) {
  await requireRole("admin")
  const filters = parseAdminOrdersFilters(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Orders"
        description="Every order on Bechedaw. Look one up, follow its progress and refund the buyer when an order goes wrong."
      >
        <Button
          size="lg"
          variant="outline"
          className="self-start sm:self-auto"
          nativeButton={false}
          render={<Link href={ADMIN_TRANSACTIONS_PATH} />}
        >
          <Wallet data-icon="inline-start" />
          Transactions
        </Button>
      </AdminPageHeader>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 @5xl/main:flex-row @5xl/main:items-center @5xl/main:justify-between">
          <FilterTabs
            label="Filter by status"
            tabs={ADMIN_ORDER_VIEWS.map((view) => ({
              label: view.label,
              href: adminOrdersHref(filters, { status: view.value }),
              active: view.value === filters.status,
            }))}
          />
          <AdminSearch
            id="admin-order-search"
            label="Search orders"
            placeholder="Order ID, buyer or seller"
            className="@5xl/main:max-w-xs"
          />
        </div>
        <OrdersToolbar filters={filters} />
      </div>

      <Suspense key={filtersKey(filters)} fallback={<TableSkeleton />}>
        <AdminOrdersResults filters={filters} />
      </Suspense>
    </div>
  )
}
