import { Suspense } from "react"
import type { Metadata } from "next"

import { FilterTabs } from "@/components/filter-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import {
  ADMIN_LISTING_VIEWS,
  adminListingsHref,
  filtersKey,
  parseAdminListingsFilters,
} from "@/lib/admin"
import { getAdminCategories, getAdminUser } from "@/lib/data/admin"
import { requireRole } from "@/lib/dal"

import { AdminPageHeader } from "../_components/admin-page-header"
import { AdminSearch } from "../_components/admin-search"
import { ListingsResults } from "./_components/listings-results"
import { ListingsToolbar } from "./_components/listings-toolbar"

export const metadata: Metadata = { title: "Moderate listings" }

export default async function AdminListingsPage({
  searchParams,
}: PageProps<"/dashboard/admin/listings">) {
  await requireRole("admin")
  const filters = parseAdminListingsFilters(await searchParams)

  const [categories, seller] = await Promise.all([
    // Hidden categories too: their listings still need moderating.
    getAdminCategories().catch((error) => {
      console.error("[admin] could not load categories:", error)
      return null
    }),
    filters.seller
      ? getAdminUser(filters.seller).catch(() => null)
      : Promise.resolve(null),
  ])

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Listings"
        description="Approve new listings, feature the best ones on the home page and take down anything that breaks the rules."
      />

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 @4xl/main:flex-row @4xl/main:items-center @4xl/main:justify-between">
          <FilterTabs
            label="Filter by status"
            tabs={ADMIN_LISTING_VIEWS.map((view) => ({
              label: view.label,
              href: adminListingsHref(filters, { status: view.value }),
              active: view.value === filters.status,
            }))}
          />
          <AdminSearch
            id="admin-listing-search"
            label="Search listings"
            placeholder="Search by title or seller"
          />
        </div>
        <ListingsToolbar
          filters={filters}
          categories={categories}
          sellerName={seller ? (seller.businessName ?? seller.name) : null}
        />
      </div>

      <Suspense key={filtersKey(filters)} fallback={<TableSkeleton />}>
        <ListingsResults filters={filters} />
      </Suspense>
    </div>
  )
}
