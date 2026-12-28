import { Suspense } from "react"
import type { Metadata } from "next"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { ListingGridSkeleton } from "@/components/listings/listing-card-skeleton"
import { requireRole } from "@/lib/dal"
import { BUYER_HOME, parsePage } from "@/lib/orders"

import { WishlistResults } from "./_components/wishlist-results"

export const metadata: Metadata = { title: "Wishlist" }

export default async function WishlistPage({
  searchParams,
}: PageProps<"/dashboard/user/wishlist">) {
  await requireRole("user")
  const page = parsePage((await searchParams).page)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: BUYER_HOME },
            { label: "Wishlist" },
          ]}
        />
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">Wishlist</h1>
          <p className="max-w-2xl text-muted-foreground">
            Listings you saved for later. Each one is a single item, so it’s
            gone once someone buys it.
          </p>
        </div>
      </div>

      <Suspense key={page} fallback={<ListingGridSkeleton count={6} />}>
        <WishlistResults page={page} />
      </Suspense>
    </div>
  )
}
