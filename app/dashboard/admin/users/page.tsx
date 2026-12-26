import { Suspense } from "react"
import type { Metadata } from "next"

import { FilterTabs } from "@/components/filter-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import {
  adminUsersHref,
  filtersKey,
  parseAdminUsersFilters,
  USER_VIEWS,
} from "@/lib/admin"
import { requireRole } from "@/lib/dal"

import { AdminPageHeader } from "../_components/admin-page-header"
import { AdminSearch } from "../_components/admin-search"
import { UsersResults } from "./_components/users-results"

export const metadata: Metadata = { title: "Manage users" }

export default async function AdminUsersPage({
  searchParams,
}: PageProps<"/dashboard/admin/users">) {
  await requireRole("admin")
  const filters = parseAdminUsersFilters(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Users"
        description="Every buyer and seller account. Open one to see their orders, or ban, unban and promote accounts."
      />

      <div className="flex flex-col gap-3 @4xl/main:flex-row @4xl/main:items-center @4xl/main:justify-between">
        <FilterTabs
          label="Filter accounts"
          tabs={USER_VIEWS.map((view) => ({
            label: view.label,
            href: adminUsersHref(filters, { view: view.value }),
            active: view.value === filters.view,
          }))}
        />
        <AdminSearch
          id="admin-user-search"
          label="Search users"
          placeholder="Search by name or email"
        />
      </div>

      <Suspense key={filtersKey(filters)} fallback={<TableSkeleton avatar />}>
        <UsersResults filters={filters} />
      </Suspense>
    </div>
  )
}
