import { Suspense } from "react"

import { ListingGridSkeleton } from "@/components/listings/listing-card-skeleton"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DEFAULT_SCOPE,
  hasActiveFilters,
  listingFiltersKey,
  type BrowseScope,
  type ListingFilters,
} from "@/lib/listings"

import { ActiveFilters } from "./active-filters"
import { FilterSidebar, FilterSidebarSkeleton } from "./filter-sidebar"
import { ListingResults } from "./listing-results"
import { MobileFilters } from "./mobile-filters"
import { SortSelect } from "./sort-select"

function activeFilterCount(filters: ListingFilters): number {
  return (
    Number(Boolean(filters.q)) +
    Number(Boolean(filters.category)) +
    Number(filters.minPrice !== undefined || filters.maxPrice !== undefined) +
    filters.condition.length +
    Number(Boolean(filters.location))
  )
}

/**
 * Filters + sort + results grid. Used by /listings and, with a locked
 * category scope, by /categories/[slug].
 */
export function BrowseListings({
  filters,
  scope = DEFAULT_SCOPE,
}: {
  filters: ListingFilters
  scope?: BrowseScope
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <aside aria-label="Listing filters" className="hidden lg:block">
        <Suspense fallback={<FilterSidebarSkeleton />}>
          <FilterSidebar filters={filters} scope={scope} />
        </Suspense>
      </aside>

      <section aria-label="Listings" className="flex min-w-0 flex-col gap-5">
        <div className="flex items-center justify-between gap-3 lg:justify-end">
          <MobileFilters activeCount={activeFilterCount(filters)}>
            <Suspense fallback={<FilterSidebarSkeleton />}>
              <FilterSidebar filters={filters} scope={scope} inSheet />
            </Suspense>
          </MobileFilters>
          <SortSelect filters={filters} scope={scope} />
        </div>

        {hasActiveFilters(filters) && (
          <Suspense fallback={null}>
            <ActiveFilters filters={filters} scope={scope} />
          </Suspense>
        )}

        <Suspense
          key={listingFiltersKey(filters)}
          fallback={<ListingGridSkeleton />}
        >
          <ListingResults filters={filters} scope={scope} />
        </Suspense>
      </section>
    </div>
  )
}

export function BrowseListingsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <div className="hidden lg:block">
        <FilterSidebarSkeleton />
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex justify-end" aria-hidden="true">
          <Skeleton className="h-9 w-56" />
        </div>
        <ListingGridSkeleton />
      </div>
    </div>
  )
}
