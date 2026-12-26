import { Skeleton } from "@/components/ui/skeleton"
import { getCategoriesOrNull } from "@/lib/data/listings"
import {
  DEFAULT_SCOPE,
  type BrowseScope,
  type ListingFilters as Filters,
} from "@/lib/listings"

import { ListingFilters } from "./listing-filters"

/** Loads categories on the server, then hands off to the client panel. */
export async function FilterSidebar({
  filters,
  inSheet,
  scope = DEFAULT_SCOPE,
}: {
  filters: Filters
  inSheet?: boolean
  scope?: BrowseScope
}) {
  // A category page locks the category, so it needs no list to choose from.
  const categories = scope.category ? [] : await getCategoriesOrNull()

  return (
    <ListingFilters
      filters={filters}
      categories={(categories ?? []).map(({ _id, name, slug }) => ({
        _id,
        name,
        slug,
      }))}
      categoriesUnavailable={categories === null}
      inSheet={inSheet}
      scope={scope}
    />
  )
}

export function FilterSidebarSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <Skeleton className="h-7 w-24" />
      {[3, 6, 2, 4].map((rows, section) => (
        <div key={section} className="flex flex-col gap-3 border-t pt-5">
          <Skeleton className="h-4 w-20" />
          {Array.from({ length: rows }, (_, row) => (
            <Skeleton key={row} className="h-5 w-full" />
          ))}
        </div>
      ))}
    </div>
  )
}
