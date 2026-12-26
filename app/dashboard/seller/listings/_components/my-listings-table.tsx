"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { Eye, ImageOff, Loader2, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { ListingStatusBadge } from "@/components/listings/listing-status-badge"
import { Button } from "@/components/ui/button"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import { formatDate, formatNumber, formatPrice } from "@/lib/format"
import { canOptimizeImage } from "@/lib/images"
import { conditionLabel, type SellerListing } from "@/lib/listings"
import {
  canEditListing,
  editListingPath,
  isPubliclyVisible,
} from "@/lib/seller"
import { cn } from "@/lib/utils"

function ListingThumb({
  src,
  className,
}: {
  src: string | undefined
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground",
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="64px"
          className="object-cover"
          unoptimized={!canOptimizeImage(src)}
        />
      ) : (
        <ImageOff className="size-5" aria-hidden="true" />
      )}
    </span>
  )
}

function ListingTitle({ listing }: { listing: SellerListing }) {
  return isPubliclyVisible(listing.status) ? (
    <Link
      href={`/listings/${listing._id}`}
      className="line-clamp-2 font-medium underline-offset-4 hover:underline"
    >
      {listing.title}
    </Link>
  ) : (
    <span className="line-clamp-2 font-medium">{listing.title}</span>
  )
}

function ListingMeta({ listing }: { listing: SellerListing }) {
  return (
    <p className="text-xs text-muted-foreground">
      {listing.category?.name ?? "No category"} ·{" "}
      {conditionLabel(listing.condition)}
    </p>
  )
}

function RejectionReason({ listing }: { listing: SellerListing }) {
  if (listing.status !== "rejected" || !listing.rejectionReason) return null
  return (
    <p className="line-clamp-2 text-xs whitespace-normal text-destructive">
      <span className="font-medium">Reason:</span> {listing.rejectionReason}
    </p>
  )
}

/**
 * The seller's listings with edit / view / delete actions. Any listing can
 * be deleted: the API soft-deletes it, so it disappears from the
 * marketplace while orders still resolve its id and details. Deleting asks
 * for confirmation, hides the row once the API agrees, then refreshes the
 * Server Component so totals and pagination catch up.
 */
export function MyListingsTable({ listings }: { listings: SellerListing[] }) {
  const router = useRouter()
  const [isRefreshing, startRefresh] = useTransition()
  const [removed, setRemoved] = useState<ReadonlySet<string>>(() => new Set())
  // `target` outlives `open` so the dialog keeps its text while closing.
  const [target, setTarget] = useState<SellerListing | null>(null)
  const [open, setOpen] = useState(false)

  const removeListing = useMutation({
    mutationFn: (listing: SellerListing) =>
      api.delete(`/listings/${listing._id}`, { auth: true }),
    onSuccess: (_data, listing) => {
      finish(listing)
      toast.success("Listing deleted", {
        description: `“${listing.title}” is no longer on Bechedaw.`,
      })
    },
    onError: (error, listing) => {
      if (error instanceof ApiError && error.status === 404) {
        finish(listing)
        toast.info("That listing was already deleted")
        return
      }
      setOpen(false)
      toast.error("Couldn’t delete the listing", {
        description: getErrorMessage(error),
      })
    },
  })

  function finish(listing: SellerListing) {
    setRemoved((previous) => new Set(previous).add(listing._id))
    setOpen(false)
    startRefresh(() => router.refresh())
  }

  function askToDelete(listing: SellerListing) {
    setTarget(listing)
    setOpen(true)
  }

  const rows = listings.filter((listing) => !removed.has(listing._id))

  function actions(listing: SellerListing, { compact }: { compact: boolean }) {
    const size = compact ? "icon-sm" : "sm"
    const variant = compact ? "ghost" : "outline"
    return (
      <>
        {isPubliclyVisible(listing.status) && (
          <Button
            variant={variant}
            size={size}
            nativeButton={false}
            render={<Link href={`/listings/${listing._id}`} />}
            aria-label={compact ? `View “${listing.title}”` : undefined}
          >
            <Eye data-icon={compact ? undefined : "inline-start"} />
            {!compact && "View"}
          </Button>
        )}
        {canEditListing(listing.status) && (
          <Button
            variant={variant}
            size={size}
            nativeButton={false}
            render={<Link href={editListingPath(listing._id)} />}
            aria-label={compact ? `Edit “${listing.title}”` : undefined}
          >
            <Pencil data-icon={compact ? undefined : "inline-start"} />
            {!compact && "Edit"}
          </Button>
        )}
        <Button
          variant={variant}
          size={size}
          onClick={() => askToDelete(listing)}
          aria-label={compact ? `Delete “${listing.title}”` : undefined}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 data-icon={compact ? undefined : "inline-start"} />
          {!compact && "Delete"}
        </Button>
      </>
    )
  }

  const columns: DataTableColumn<SellerListing>[] = [
    {
      id: "listing",
      header: "Listing",
      className: "min-w-64 whitespace-normal",
      cell: (listing) => (
        <div className="flex items-center gap-3">
          <ListingThumb src={listing.images[0]} className="size-14" />
          <div className="flex min-w-0 flex-col gap-1">
            <ListingTitle listing={listing} />
            <ListingMeta listing={listing} />
          </div>
        </div>
      ),
    },
    {
      id: "price",
      header: "Price",
      className: "text-right tabular-nums",
      cell: (listing) => (
        <span className="font-medium">{formatPrice(listing.price)}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      className: "max-w-60",
      cell: (listing) => (
        <div className="flex flex-col items-start gap-1.5">
          <ListingStatusBadge status={listing.status} />
          <RejectionReason listing={listing} />
        </div>
      ),
    },
    {
      id: "views",
      header: "Views",
      className: "text-right tabular-nums",
      cell: (listing) => formatNumber(listing.views ?? 0),
    },
    {
      id: "listed",
      header: "Listed",
      className: "text-muted-foreground",
      cell: (listing) => (
        <time dateTime={listing.createdAt}>
          {formatDate(listing.createdAt)}
        </time>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "w-px text-right",
      cell: (listing) => (
        <div className="flex justify-end gap-1">
          {actions(listing, { compact: true })}
        </div>
      ),
    },
  ]

  return (
    <>
      {rows.length ? (
        <DataTable
          caption="Your listings"
          columns={columns}
          rows={rows}
          getRowKey={(listing) => listing._id}
          className={cn(isRefreshing && "opacity-70 transition-opacity")}
          renderCard={(listing) => (
            <article className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex gap-3">
                <ListingThumb src={listing.images[0]} className="size-20" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <ListingTitle listing={listing} />
                  <ListingMeta listing={listing} />
                  <p className="font-heading font-bold tabular-nums">
                    {formatPrice(listing.price)}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <ListingStatusBadge status={listing.status} />
                  <span>
                    {formatNumber(listing.views ?? 0)} views · Listed{" "}
                    <time dateTime={listing.createdAt}>
                      {formatDate(listing.createdAt)}
                    </time>
                  </span>
                </div>
                <RejectionReason listing={listing} />
              </div>
              <div className="flex flex-wrap gap-2 border-t pt-3">
                {actions(listing, { compact: false })}
              </div>
            </article>
          )}
        />
      ) : (
        <p
          role="status"
          className="flex items-center justify-center gap-2 rounded-2xl border border-dashed py-14 text-sm text-muted-foreground"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Updating your listings…
        </p>
      )}

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        icon={Trash2}
        destructive
        title="Delete this listing?"
        description={
          target
            ? `“${target.title}” will be taken down and removed from your listings. Orders that include it keep their details. This can’t be undone.`
            : undefined
        }
        confirmLabel="Delete listing"
        pendingLabel="Deleting…"
        pending={removeListing.isPending}
        onConfirm={() => target && removeListing.mutate(target)}
      />
    </>
  )
}
