import Link from "next/link"
import { Heart, SearchX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { ListingCard } from "@/components/listings/listing-card"
import { LISTING_GRID_CLASS } from "@/components/listings/listing-card-skeleton"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { Button } from "@/components/ui/button"
import { getMyWishlist, type WishlistPage } from "@/lib/data/wishlist"
import { wishlistHref } from "@/lib/wishlist"

import { RemoveSavedButton } from "./remove-saved-button"

/** The user's saved listings, with pagination. */
export async function WishlistResults({ page }: { page: number }) {
  let result: WishlistPage
  try {
    result = await getMyWishlist(page)
  } catch (error) {
    console.error("[wishlist] could not load saved listings:", error)
    return (
      <ErrorState
        title="We couldn’t load your wishlist"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  const { listings, meta } = result

  if (!listings.length) {
    if (page > 1 && meta.total > 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="This page is empty"
          description={`There ${meta.totalPages === 1 ? "is only 1 page" : `are only ${meta.totalPages} pages`} of saved listings.`}
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href={wishlistHref(1)} />}
          >
            Back to page 1
          </Button>
        </EmptyState>
      )
    }
    return (
      <EmptyState
        icon={Heart}
        title="Nothing saved yet"
        description="Press Save on a listing you like and it will wait for you here."
      >
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/listings" />}
        >
          Browse listings
        </Button>
      </EmptyState>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Cards are h3s. */}
      <h2 className="sr-only">Saved listings</h2>
      <ResultsCount
        meta={meta}
        shown={listings.length}
        noun={{ one: "saved listing", other: "saved listings" }}
      />
      <ul className={LISTING_GRID_CLASS}>
        {listings.map((listing) => (
          <li key={listing._id} className="flex flex-col gap-2">
            <ListingCard
              listing={listing}
              sold={listing.status === "sold"}
              className="h-auto flex-1"
            />
            <RemoveSavedButton listingId={listing._id} title={listing.title} />
          </li>
        ))}
      </ul>
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={wishlistHref}
      />
    </div>
  )
}
