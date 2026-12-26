import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Plus } from "lucide-react"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { Button } from "@/components/ui/button"
import { requireApprovedSeller } from "@/lib/dal"
import {
  NEW_LISTING_PATH,
  parseMyListingsFilters,
  SELLER_HOME,
} from "@/lib/seller"

import { MyListingsResults } from "./_components/my-listings-results"
import { MyListingsSkeleton } from "./_components/my-listings-skeleton"
import { MyListingsTabs } from "./_components/my-listings-tabs"

export const metadata: Metadata = { title: "My listings" }

export default async function MyListingsPage({
  searchParams,
}: PageProps<"/dashboard/seller/listings">) {
  await requireApprovedSeller()
  const filters = parseMyListingsFilters(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          items={[
            { label: "Seller dashboard", href: SELLER_HOME },
            { label: "My listings" },
          ]}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold">My listings</h1>
            <p className="max-w-2xl text-muted-foreground">
              Track reviews, update details and remove items you no longer sell.
            </p>
          </div>
          <Button
            size="lg"
            className="self-start sm:self-auto"
            nativeButton={false}
            render={<Link href={NEW_LISTING_PATH} />}
          >
            <Plus data-icon="inline-start" />
            List an item
          </Button>
        </div>
      </div>

      <MyListingsTabs current={filters.status} />

      <Suspense
        key={`${filters.status}:${filters.page}`}
        fallback={<MyListingsSkeleton />}
      >
        <MyListingsResults filters={filters} />
      </Suspense>
    </div>
  )
}
