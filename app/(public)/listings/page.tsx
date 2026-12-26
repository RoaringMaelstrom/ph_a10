import { Suspense } from "react"
import type { Metadata } from "next"

import { ListingGridSkeleton } from "@/components/listings/listing-card-skeleton"
import { PageHeader } from "@/components/page-header"
import {
  hasActiveFilters,
  listingFiltersKey,
  parseListingFilters,
  type ListingFilters,
} from "@/lib/listings"

import { ActiveFilters } from "./_components/active-filters"
import {
  FilterSidebar,
  FilterSidebarSkeleton,
} from "./_components/filter-sidebar"
import { ListingResults } from "./_components/listing-results"
import { MobileFilters } from "./_components/mobile-filters"
import { SortSelect } from "./_components/sort-select"

const DESCRIPTION =
  "Browse pre-owned phones, furniture, bikes and more from verified sellers across Bangladesh. Filter by category, price, condition and location."

export async function generateMetadata({
  searchParams,
}: PageProps<"/listings">): Promise<Metadata> {
  const { q } = parseListingFilters(await searchParams)
  return {
    title: q ? `Results for “${q}”` : "Browse listings",
    description: DESCRIPTION,
  }
}

function activeFilterCount(filters: ListingFilters): number {
  return (
    Number(Boolean(filters.q)) +
    Number(Boolean(filters.category)) +
    Number(filters.minPrice !== undefined || filters.maxPrice !== undefined) +
    filters.condition.length +
    Number(Boolean(filters.location))
  )
}

export default async function ListingsPage({
  searchParams,
}: PageProps<"/listings">) {
  const filters = parseListingFilters(await searchParams)

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <PageHeader
        eyebrow="Marketplace"
        title={filters.q ? <>Results for “{filters.q}”</> : "Browse listings"}
        description="Pre-owned finds from verified sellers across Bangladesh. Every listing is reviewed by our team before it goes live."
        className="[&_h1]:break-words"
      />

      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
        <aside aria-label="Listing filters" className="hidden lg:block">
          <Suspense fallback={<FilterSidebarSkeleton />}>
            <FilterSidebar filters={filters} />
          </Suspense>
        </aside>

        <section aria-label="Listings" className="flex min-w-0 flex-col gap-5">
          <div className="flex items-center justify-between gap-3 lg:justify-end">
            <MobileFilters activeCount={activeFilterCount(filters)}>
              <Suspense fallback={<FilterSidebarSkeleton />}>
                <FilterSidebar filters={filters} inSheet />
              </Suspense>
            </MobileFilters>
            <SortSelect filters={filters} />
          </div>

          {hasActiveFilters(filters) && (
            <Suspense fallback={null}>
              <ActiveFilters filters={filters} />
            </Suspense>
          )}

          <Suspense
            key={listingFiltersKey(filters)}
            fallback={<ListingGridSkeleton />}
          >
            <ListingResults filters={filters} />
          </Suspense>
        </section>
      </div>
    </main>
  )
}
