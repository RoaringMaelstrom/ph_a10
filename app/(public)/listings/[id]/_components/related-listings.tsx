import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { ListingCard } from "@/components/listings/listing-card"
import { ListingCardSkeleton } from "@/components/listings/listing-card-skeleton"
import { Skeleton } from "@/components/ui/skeleton"
import { getRelatedListings } from "@/lib/data/listings"
import { categoryPath, type ListingDetails } from "@/lib/listings"

const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"

/**
 * "More in <category>". Nice to have, so a failure or an empty result just
 * leaves the section out instead of showing an error.
 */
export async function RelatedListings({
  listing,
}: {
  listing: ListingDetails
}) {
  if (!listing.category) return null

  let related
  try {
    related = await getRelatedListings(listing)
  } catch (error) {
    console.error("[listing] could not load related listings:", error)
    return null
  }
  if (related.length === 0) return null

  return (
    <section aria-labelledby="related-heading" className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <h2 id="related-heading" className="text-2xl font-bold">
          More in {listing.category.name}
        </h2>
        <Link
          href={categoryPath(listing.category.slug)}
          className="-my-0.5 inline-flex min-h-6 shrink-0 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          See all
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ul className={GRID}>
        {related.map((item) => (
          <li key={item._id}>
            <ListingCard listing={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function RelatedListingsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <Skeleton className="h-8 w-64" />
      <div className={GRID}>
        {Array.from({ length: 4 }, (_, index) => (
          <ListingCardSkeleton key={index} />
        ))}
      </div>
    </div>
  )
}
