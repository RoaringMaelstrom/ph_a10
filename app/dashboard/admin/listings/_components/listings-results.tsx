import Link from "next/link"
import { ClipboardCheck, Package } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { Button } from "@/components/ui/button"
import {
  adminListingsHref,
  type AdminListing,
  type AdminListingsFilters,
} from "@/lib/admin"
import { getAdminListings, type AdminPage } from "@/lib/data/admin"

import { NoMatches, PastLastPage } from "../../_components/result-states"
import { ListingsTable } from "./listings-table"

function narrowed(filters: AdminListingsFilters): boolean {
  return Boolean(filters.category || filters.seller || filters.featured)
}

export async function ListingsResults({
  filters,
}: {
  filters: AdminListingsFilters
}) {
  let result: AdminPage<AdminListing>
  try {
    result = await getAdminListings(filters)
  } catch (error) {
    console.error("[admin] could not load listings:", error)
    return (
      <ErrorState
        title="We couldn’t load the listings"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  const { rows, meta } = result

  if (!rows.length) {
    if (filters.page > 1 && meta.total > 0) {
      return (
        <PastLastPage
          totalPages={meta.totalPages}
          firstPageHref={adminListingsHref(filters)}
        />
      )
    }
    if (filters.q) {
      return (
        <NoMatches
          query={filters.q}
          noun="listings"
          hint="Check the spelling, or search by title, seller name or email."
          clearHref={adminListingsHref(filters, { q: undefined })}
        />
      )
    }
    if (narrowed(filters)) {
      return (
        <EmptyState
          icon={Package}
          title="No listings match these filters"
          description="Try another category, or clear the filters to see more."
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <Link
                href={adminListingsHref(filters, {
                  category: undefined,
                  seller: undefined,
                  featured: false,
                })}
              />
            }
          >
            Clear filters
          </Button>
        </EmptyState>
      )
    }
    if (filters.status === "pending") {
      return (
        <EmptyState
          icon={ClipboardCheck}
          title="You’re all caught up"
          description="No listings are waiting for review. New ones appear here as sellers submit them."
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <Link href={adminListingsHref(filters, { status: "live" })} />
            }
          >
            Show live listings
          </Button>
        </EmptyState>
      )
    }
    return (
      <EmptyState
        icon={Package}
        title="No listings here"
        description="Listings with this status will show up here."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultsCount
        meta={meta}
        shown={rows.length}
        noun={{ one: "listing", other: "listings" }}
      />
      <ListingsTable listings={rows} filters={filters} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => adminListingsHref(filters, { page })}
      />
    </div>
  )
}
