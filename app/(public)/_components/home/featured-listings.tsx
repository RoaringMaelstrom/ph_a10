import { Suspense } from "react"
import Link from "next/link"
import { Sparkles } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { ListingCard } from "@/components/listings/listing-card"
import { ListingCardSkeleton } from "@/components/listings/listing-card-skeleton"
import { Reveal } from "@/components/motion/reveal"
import { Button } from "@/components/ui/button"
import {
  FEATURED_LISTINGS_COUNT,
  getFeaturedListings,
} from "@/lib/data/listings"
import type { ListingSummary } from "@/lib/listings"

import { HomeSection, SectionHeader } from "./section-header"
import { ViewAllLink } from "./view-all-link"

const GRID_CLASS = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"

export function FeaturedListings() {
  return (
    <HomeSection labelledBy="featured-title" id="featured">
      <SectionHeader
        id="featured-title"
        eyebrow="Featured"
        title="Featured listings"
        description="Standout items picked by our team from approved listings, each from a verified seller."
        action={<ViewAllLink href="/listings">Browse all listings</ViewAllLink>}
      />
      <Suspense fallback={<FeaturedListingsSkeleton />}>
        <FeaturedGrid />
      </Suspense>
    </HomeSection>
  )
}

async function FeaturedGrid() {
  let listings: ListingSummary[]
  try {
    listings = await getFeaturedListings()
  } catch (error) {
    console.error("[home] could not load featured listings:", error)
    return (
      <ErrorState
        headingLevel="h3"
        title="We couldn’t load featured listings"
        description="The marketplace server didn’t respond. Try again in a moment, or browse every listing instead."
      >
        <BrowseButton />
      </ErrorState>
    )
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        headingLevel="h3"
        title="No featured listings right now"
        description="Our team features standout items regularly. In the meantime, every approved listing is ready to browse."
      >
        <BrowseButton />
      </EmptyState>
    )
  }

  return (
    <ul className={GRID_CLASS}>
      {listings.map((listing, index) => (
        <Reveal as="li" key={listing._id} index={index} className="h-full">
          <ListingCard listing={listing} />
        </Reveal>
      ))}
    </ul>
  )
}

function BrowseButton() {
  return (
    <Button
      variant="outline"
      nativeButton={false}
      render={<Link href="/listings" />}
    >
      Browse listings
    </Button>
  )
}

function FeaturedListingsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading featured listings"
      className={GRID_CLASS}
    >
      {Array.from({ length: FEATURED_LISTINGS_COUNT }, (_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  )
}
