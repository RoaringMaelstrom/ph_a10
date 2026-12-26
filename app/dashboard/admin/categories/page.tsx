import { Suspense } from "react"
import type { Metadata } from "next"

import { FilterTabs } from "@/components/filter-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import {
  adminCategoriesHref,
  CATEGORY_VIEWS,
  parseCategoryView,
} from "@/lib/admin"
import { requireRole } from "@/lib/dal"

import { AdminPageHeader } from "../_components/admin-page-header"
import { CategoriesResults } from "./_components/categories-results"
import { NewCategoryButton } from "./_components/new-category-button"

export const metadata: Metadata = { title: "Manage categories" }

export default async function AdminCategoriesPage({
  searchParams,
}: PageProps<"/dashboard/admin/categories">) {
  await requireRole("admin")
  const view = parseCategoryView(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Categories"
        description="The groups buyers browse and sellers file listings under. Hide a category to take it off the marketplace; only unused ones can be deleted."
      >
        <NewCategoryButton />
      </AdminPageHeader>

      <FilterTabs
        label="Filter categories"
        tabs={CATEGORY_VIEWS.map((option) => ({
          label: option.label,
          href: adminCategoriesHref(option.value),
          active: option.value === view,
        }))}
      />

      <Suspense key={view} fallback={<TableSkeleton />}>
        <CategoriesResults view={view} />
      </Suspense>
    </div>
  )
}
