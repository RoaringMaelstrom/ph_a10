import Link from "next/link"
import { Package, Plus, SearchX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Pagination } from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { getMyListings, type MyListingsPage } from "@/lib/data/seller-listings"
import { formatNumber } from "@/lib/format"
import {
  myListingsHref,
  NEW_LISTING_PATH,
  type MyListingsFilters,
  type MyListingsTab,
} from "@/lib/seller"

import { MyListingsTable } from "./my-listings-table"

const EMPTY_TAB: Record<
  Exclude<MyListingsTab, "all">,
  { title: string; description: string }
> = {
  live: {
    title: "No live listings",
    description:
      "Listings appear here once our team approves them, usually within a day.",
  },
  pending: {
    title: "Nothing in review",
    description: "None of your listings are waiting for review right now.",
  },
  rejected: {
    title: "No rejected listings",
    description: "Nice: none of your listings need changes.",
  },
  sold: {
    title: "No sales yet",
    description: "Listings move here once a buyer pays for them.",
  },
}

function NewListingButton() {
  return (
    <Button
      size="lg"
      nativeButton={false}
      render={<Link href={NEW_LISTING_PATH} />}
    >
      <Plus data-icon="inline-start" />
      List an item
    </Button>
  )
}

export async function MyListingsResults({
  filters,
}: {
  filters: MyListingsFilters
}) {
  let result: MyListingsPage
  try {
    result = await getMyListings(filters)
  } catch (error) {
    console.error("[seller] could not load listings:", error)
    return (
      <ErrorState
        title="We couldn’t load your listings"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  const { listings, meta } = result

  if (!listings.length) {
    if (filters.page > 1 && meta.total > 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="This page is empty"
          description={`There are only ${meta.totalPages} ${meta.totalPages === 1 ? "page" : "pages"} of listings here.`}
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <Link
                href={myListingsHref({ status: filters.status, page: 1 })}
              />
            }
          >
            Back to page 1
          </Button>
        </EmptyState>
      )
    }

    if (filters.status === "all") {
      return (
        <EmptyState
          icon={Package}
          title="You haven’t listed anything yet"
          description="Snap a few photos, set a price and submit. We review every listing before it goes live."
        >
          <NewListingButton />
        </EmptyState>
      )
    }

    const empty = EMPTY_TAB[filters.status]
    return (
      <EmptyState
        icon={Package}
        title={empty.title}
        description={empty.description}
      >
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={myListingsHref({})} />}
        >
          Show all listings
        </Button>
      </EmptyState>
    )
  }

  const first = (meta.page - 1) * meta.limit + 1
  const last = first + listings.length - 1

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-medium text-foreground tabular-nums">
          {first}–{last}
        </span>{" "}
        of{" "}
        <span className="font-medium text-foreground tabular-nums">
          {formatNumber(meta.total)}
        </span>{" "}
        {meta.total === 1 ? "listing" : "listings"}
      </p>
      <MyListingsTable listings={listings} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => myListingsHref({ status: filters.status, page })}
      />
    </div>
  )
}
