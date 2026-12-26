"use client"

import * as React from "react"
import Image from "next/image"
import { ImageOff, Loader2 } from "lucide-react"

import { ListingStatusBadge } from "@/components/listings/listing-status-badge"
import { Button } from "@/components/ui/button"
import { isLive, type AdminListing } from "@/lib/admin"
import { formatDate, formatNumber, formatPrice } from "@/lib/format"
import { canOptimizeImage } from "@/lib/images"
import { conditionLabel } from "@/lib/listings"
import { cn } from "@/lib/utils"

import { ReviewFacts, ReviewSheet } from "../../_components/review-sheet"
import {
  FeaturedBadge,
  LISTING_ACTION,
  ListingSeller,
  PublicLink,
} from "./listing-bits"
import { listingActionsFor, type ListingAction } from "./use-listing-moderation"

function Gallery({ listing }: { listing: AdminListing }) {
  const [selected, setSelected] = React.useState(0)
  const images = listing.images
  const current = images[Math.min(selected, images.length - 1)]

  if (!current) {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl bg-muted text-sm text-muted-foreground">
        <ImageOff className="size-6" aria-hidden="true" />
        No photos
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
        <Image
          src={current}
          alt={`${listing.title}, photo ${selected + 1} of ${images.length}`}
          fill
          sizes="(min-width: 640px) 480px, 100vw"
          className="object-contain"
          unoptimized={!canOptimizeImage(current)}
        />
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Photos">
          {images.map((src, index) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === selected}
                className={cn(
                  "relative block size-14 overflow-hidden rounded-lg border-2 bg-muted transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  index === selected ? "border-primary" : "border-transparent"
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                  unoptimized={!canOptimizeImage(src)}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Everything a moderator needs to judge one listing, with the decisions. */
export function ListingReviewSheet({
  listing,
  open,
  onOpenChange,
  onAction,
  pendingAction,
}: {
  listing: AdminListing | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onAction: (action: ListingAction, listing: AdminListing) => void
  /** The action running on this listing, if any. */
  pendingAction?: ListingAction
}) {
  const busy = Boolean(pendingAction)
  const actions = listing ? listingActionsFor(listing) : []
  // Primary decision last, so it sits on the right (first on phones).
  const order: ListingAction[] = [
    "remove",
    "reject",
    "unfeature",
    "feature",
    "approve",
  ]
  const sorted = order.filter((action) => actions.includes(action))

  return (
    <ReviewSheet
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next)
      }}
      title="Review listing"
      description={
        listing ? `Listed ${formatDate(listing.createdAt)}` : undefined
      }
      footer={
        listing && (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
            {sorted.map((action) => {
              const { label, icon: Icon, destructive } = LISTING_ACTION[action]
              const primary = action === "approve"
              return (
                <Button
                  key={action}
                  size="lg"
                  variant={primary ? "default" : "outline"}
                  disabled={busy}
                  onClick={() => onAction(action, listing)}
                  className={cn(
                    destructive &&
                      "text-destructive hover:bg-destructive/10 hover:text-destructive"
                  )}
                >
                  {pendingAction === action ? (
                    <Loader2
                      className="animate-spin"
                      data-icon="inline-start"
                    />
                  ) : (
                    <Icon data-icon="inline-start" />
                  )}
                  {label}
                </Button>
              )
            })}
          </div>
        )
      }
    >
      {listing && (
        <>
          <Gallery key={listing._id} listing={listing} />

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5">
              <ListingStatusBadge status={listing.status} />
              {listing.isFeatured && <FeaturedBadge />}
            </div>
            <h3 className="text-lg font-semibold break-words">
              {listing.title}
            </h3>
            <p className="font-heading text-2xl font-bold tabular-nums">
              {formatPrice(listing.price)}
            </p>
            {isLive(listing.status) && (
              <PublicLink id={listing._id} title={listing.title} />
            )}
          </div>

          {listing.status === "rejected" && (
            <div
              role="note"
              className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm"
            >
              <p className="font-medium">Rejection reason</p>
              <p className="break-words text-muted-foreground">
                {listing.rejectionReason ?? "No reason was recorded."}
              </p>
            </div>
          )}

          <ReviewFacts
            items={[
              {
                label: "Category",
                value: listing.category?.name ?? "No category",
              },
              { label: "Condition", value: conditionLabel(listing.condition) },
              { label: "Location", value: listing.location || "—" },
              { label: "Views", value: formatNumber(listing.views ?? 0) },
              {
                label: "Seller",
                value: <ListingSeller listing={listing} />,
                wide: true,
              },
              {
                label: "Description",
                value: listing.description || "—",
                wide: true,
              },
            ]}
          />
        </>
      )}
    </ReviewSheet>
  )
}
