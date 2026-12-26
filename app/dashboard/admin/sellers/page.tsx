import { Suspense } from "react"
import type { Metadata } from "next"

import { FilterTabs } from "@/components/filter-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import {
  adminSellersHref,
  filtersKey,
  parseAdminSellersFilters,
  SELLER_VIEWS,
} from "@/lib/admin"
import { requireRole } from "@/lib/dal"

import { AdminPageHeader } from "../_components/admin-page-header"
import { AdminSearch } from "../_components/admin-search"
import { SellersResults } from "./_components/sellers-results"

export const metadata: Metadata = { title: "Manage sellers" }

export default async function AdminSellersPage({
  searchParams,
}: PageProps<"/dashboard/admin/sellers">) {
  await requireRole("admin")
  const filters = parseAdminSellersFilters(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Sellers"
        description="Review applications, keep an eye on seller performance and pause sellers who break the rules."
      />

      <div className="flex flex-col gap-3 @4xl/main:flex-row @4xl/main:items-center @4xl/main:justify-between">
        <FilterTabs
          label="Filter by seller status"
          tabs={SELLER_VIEWS.map((view) => ({
            label: view.label,
            href: adminSellersHref(filters, { status: view.value }),
            active: view.value === filters.status,
          }))}
        />
        <AdminSearch
          id="admin-seller-search"
          label="Search sellers"
          placeholder="Search by name, email or business"
        />
      </div>

      <Suspense key={filtersKey(filters)} fallback={<TableSkeleton avatar />}>
        <SellersResults filters={filters} />
      </Suspense>
    </div>
  )
}
