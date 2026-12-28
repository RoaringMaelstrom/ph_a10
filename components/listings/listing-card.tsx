import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ImageOff, MapPin, Sparkles } from "lucide-react"

import { ConditionBadge } from "@/components/listings/condition-badge"
import { ListingStatusBadge } from "@/components/listings/listing-status-badge"
import { PriceTag } from "@/components/listings/price-tag"
import { Button } from "@/components/ui/button"
import { canOptimizeImage } from "@/lib/images"
import type { ListingSummary } from "@/lib/listings"
import { cn } from "@/lib/utils"

/**
 * Marketplace card. Fixed 4:3 image and a flex column with the button
 * pushed to the bottom, so every card in a grid row has the same height.
 */
export function ListingCard({
  listing,
  priority = false,
  sold = false,
  className,
}: {
  listing: ListingSummary
  priority?: boolean
  /** Marks a saved listing that someone has bought since. */
  sold?: boolean
  className?: string
}) {
  const href = `/listings/${listing._id}`
  const image = listing.images[0]

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-shadow hover:shadow-card-hover",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image ? (
          <Image
            src={image}
            alt={listing.title}
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 100vw"
            preload={priority}
            unoptimized={!canOptimizeImage(image)}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-8" aria-hidden="true" />
            <span className="text-xs">No photo</span>
          </div>
        )}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <ConditionBadge condition={listing.condition} />
          {sold ? (
            <ListingStatusBadge status="sold" />
          ) : listing.isFeatured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-highlight px-2 py-0.5 text-xs font-semibold text-highlight-foreground">
              <Sparkles className="size-3" aria-hidden="true" />
              Featured
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1.5">
          {listing.category && (
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              {listing.category.name}
            </p>
          )}
          <h3 className="line-clamp-1 text-base font-semibold">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
            >
              {listing.title}
            </Link>
          </h3>
          <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
            {listing.description}
          </p>
        </div>

        <div className="mt-auto flex flex-col gap-3">
          <div className="flex items-end justify-between gap-3">
            <PriceTag amount={listing.price} />
            <p className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{listing.location}</span>
            </p>
          </div>
          <Button
            variant="secondary"
            className="relative z-10 w-full"
            tabIndex={-1}
            aria-hidden="true"
            nativeButton={false}
            render={<Link href={href} />}
          >
            View details
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  )
}
