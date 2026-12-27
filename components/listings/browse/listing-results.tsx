import Link from "next/link"
import { PackageOpen, SearchX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { ListingCard } from "@/components/listings/listing-card"
import { LISTING_GRID_CLASS } from "@/components/listings/listing-card-skeleton"
import { Pagination } from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { getListings, type ListingsPage } from "@/lib/data/listings"
import { formatNumber } from "@/lib/format"
import {
  DEFAULT_SCOPE,
  EMPTY_FILTERS,
  hasActiveFilters,
  listingsHref,
  scopedFilters,
  type BrowseScope,
  type ListingFilters,
} from "@/lib/listings"

/** Fetches one page of results. Suspends; keyed by the query by its parent. */
export async function ListingResults({
  filters,
  scope = DEFAULT_SCOPE,
}: {
  filters: ListingFilters
  scope?: BrowseScope
}) {
  const hrefWith = (patch: Partial<ListingFilters>) =>
    listingsHref(filters, patch, scope.basePath)

  let result: ListingsPage
  try {
    result = await getListings(scopedFilters(filters, scope))
  } catch (error) {
    console.error("[listings] could not load listings:", error)
    return (
      <ErrorState
        title="We couldn’t load listings"
        description="The marketplace server didn’t respond. Your filters are saved in the address bar, so you can try again in a moment."
      />
    )
  }

  const { listings, meta } = result

  if (listings.length === 0) {
    if (meta.total > 0 && filters.page > meta.totalPages) {
      return (
        <EmptyState
          icon={SearchX}
          title="There’s nothing on this page"
          description={`These results only go up to page ${meta.totalPages}.`}
        >
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href={hrefWith({ page: 1 })} />}
          >
            Back to page 1
          </Button>
        </EmptyState>
      )
    }

    if (hasActiveFilters(filters)) {
      return (
        <EmptyState
          icon={SearchX}
          title="No listings match your filters"
          description="Try removing a filter, widening the price range or searching for something more general."
        >
          <Button
            size="lg"
            nativeButton={false}
            render={
              <Link
                href={listingsHref(
                  { ...EMPTY_FILTERS, sort: filters.sort },
                  {},
                  scope.basePath
                )}
              />
            }
          >
            Clear all filters
          </Button>
        </EmptyState>
      )
    }

    return (
      <EmptyState
        icon={PackageOpen}
        title={
          scope.category
            ? `No ${scope.category.name.toLowerCase()} listings yet`
            : "No listings yet"
        }
        description="Approved listings from verified sellers will show up here. Check back soon."
      >
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={scope.category ? "/categories" : "/"} />}
        >
          {scope.category ? "See other categories" : "Back to home"}
        </Button>
      </EmptyState>
    )
  }

  const from = (meta.page - 1) * meta.limit + 1
  const to = from + listings.length - 1

  return (
    <div className="flex flex-col gap-6">
      {/* Cards are h3s; on phones the filters (with their h2) are hidden. */}
      <h2 className="sr-only">Results</h2>
      <p className="text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-semibold text-foreground tabular-nums">
          {formatNumber(from)}–{formatNumber(to)}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-foreground tabular-nums">
          {formatNumber(meta.total)}
        </span>{" "}
        {meta.total === 1 ? "listing" : "listings"}
      </p>

      <ul className={LISTING_GRID_CLASS}>
        {listings.map((listing, index) => (
          <li key={listing._id}>
            <ListingCard listing={listing} priority={index < 3} />
          </li>
        ))}
      </ul>

      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => hrefWith({ page })}
        className="border-t pt-6"
      />
    </div>
  )
}
