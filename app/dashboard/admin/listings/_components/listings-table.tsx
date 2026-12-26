"use client"

import * as React from "react"
import { Eye, Loader2, MoreHorizontal } from "lucide-react"

import { DataTable, type DataTableColumn } from "@/components/data-table"
import { ListingStatusBadge } from "@/components/listings/listing-status-badge"
import { ListingThumb } from "@/components/listings/listing-thumb"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  isLive,
  type AdminListing,
  type AdminListingsFilters,
} from "@/lib/admin"
import { formatDate, formatNumber, formatPrice } from "@/lib/format"
import { conditionLabel } from "@/lib/listings"
import { cn } from "@/lib/utils"

import { UpdatingRows } from "../../_components/result-states"
import { useRowUpdates } from "../../_components/use-row-updates"
import { FeaturedBadge, LISTING_ACTION, ListingSeller } from "./listing-bits"
import { ListingReviewSheet } from "./listing-review-sheet"
import {
  listingActionsFor,
  useListingModeration,
  type ListingAction,
} from "./use-listing-moderation"

/** Whether a listing still matches the filters after an action. */
function inView(filters: AdminListingsFilters, listing: AdminListing) {
  if (filters.featured && !listing.isFeatured) return false
  switch (filters.status) {
    case "pending":
      return listing.status === "pending"
    case "live":
      return isLive(listing.status)
    case "rejected":
      return listing.status === "rejected"
    case "sold":
      return listing.status === "sold"
    default:
      return true
  }
}

function Status({ listing }: { listing: AdminListing }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex flex-wrap gap-1.5">
        <ListingStatusBadge status={listing.status} />
        {listing.isFeatured && <FeaturedBadge />}
      </div>
      {listing.status === "rejected" && listing.rejectionReason && (
        <p className="line-clamp-2 text-xs whitespace-normal text-destructive">
          <span className="font-medium">Reason:</span> {listing.rejectionReason}
        </p>
      )}
    </div>
  )
}

/**
 * Listings for moderation. The title opens a review sheet with the photos,
 * description and decisions; quick actions sit in each row's menu.
 */
export function ListingsTable({
  listings,
  filters,
}: {
  listings: AdminListing[]
  filters: AdminListingsFilters
}) {
  const { rows, apply, isRefreshing } = useRowUpdates(listings)
  const [reviewing, setReviewing] = React.useState<AdminListing | null>(null)
  const [sheetOpen, setSheetOpen] = React.useState(false)

  const { run, dialogs, pendingId, pendingAction } = useListingModeration({
    onDone: (target, update, action) => {
      const current = rows.find((row) => row._id === target._id)
      if (!current) return
      const next =
        update === "removed" || !inView(filters, { ...current, ...update })
          ? "removed"
          : update
      apply(target._id, next)
      // Decisions close the sheet; feature toggles keep it open.
      if (action !== "feature" && action !== "unfeature") setSheetOpen(false)
    },
  })

  // The sheet shows the row's latest state (e.g. after featuring).
  const shown = reviewing
    ? (rows.find((row) => row._id === reviewing._id) ?? reviewing)
    : null

  function review(listing: AdminListing) {
    setReviewing(listing)
    setSheetOpen(true)
  }

  function act(action: ListingAction, listing: AdminListing) {
    run(action, listing)
  }

  function titleButton(listing: AdminListing) {
    return (
      <button
        type="button"
        onClick={() => review(listing)}
        className="line-clamp-2 text-left font-medium underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
      >
        {listing.title}
      </button>
    )
  }

  function menu(listing: AdminListing) {
    const actions = listingActionsFor(listing)
    const pending = pendingId === listing._id
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for “${listing.title}”`}
          disabled={pending}
        >
          {pending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <MoreHorizontal aria-hidden="true" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => review(listing)}>
              <Eye aria-hidden="true" />
              Review details
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {actions.map((action) => {
              const { label, icon: Icon, destructive } = LISTING_ACTION[action]
              return (
                <DropdownMenuItem
                  key={action}
                  variant={destructive ? "destructive" : "default"}
                  onClick={() => act(action, listing)}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  const columns: DataTableColumn<AdminListing>[] = [
    {
      id: "listing",
      header: "Listing",
      className: "min-w-64 max-w-96 whitespace-normal",
      cell: (listing) => (
        <div className="flex items-center gap-3">
          <ListingThumb src={listing.images[0]} className="size-14" />
          <div className="flex min-w-0 flex-col gap-1">
            {titleButton(listing)}
            <p className="text-xs text-muted-foreground">
              {listing.category?.name ?? "No category"} ·{" "}
              {conditionLabel(listing.condition)}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "seller",
      header: "Seller",
      className: "max-w-48",
      cell: (listing) => <ListingSeller listing={listing} />,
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
      cell: (listing) => <Status listing={listing} />,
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
        <div className="flex items-center justify-end gap-1">
          {listing.status === "pending" && (
            <Button
              size="sm"
              onClick={() => review(listing)}
              aria-label={`Review “${listing.title}”`}
            >
              Review
            </Button>
          )}
          {menu(listing)}
        </div>
      ),
    },
  ]

  return (
    <>
      {rows.length ? (
        <DataTable
          caption="Listings"
          columns={columns}
          rows={rows}
          getRowKey={(listing) => listing._id}
          className={cn(isRefreshing && "opacity-70 transition-opacity")}
          renderCard={(listing) => (
            <article className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex gap-3">
                <ListingThumb src={listing.images[0]} className="size-20" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  {titleButton(listing)}
                  <p className="text-xs text-muted-foreground">
                    {listing.category?.name ?? "No category"} ·{" "}
                    {conditionLabel(listing.condition)}
                  </p>
                  <p className="font-heading font-bold tabular-nums">
                    {formatPrice(listing.price)}
                  </p>
                </div>
                <div className="shrink-0">{menu(listing)}</div>
              </div>
              <Status listing={listing} />
              <div className="flex items-center justify-between gap-3 border-t pt-3 text-sm">
                <ListingSeller listing={listing} />
                <Button
                  size="sm"
                  variant={listing.status === "pending" ? "default" : "outline"}
                  onClick={() => review(listing)}
                  className="shrink-0"
                  aria-label={`${listing.status === "pending" ? "Review" : "Details for"} “${listing.title}”`}
                >
                  {listing.status === "pending" ? "Review" : "Details"}
                </Button>
              </div>
            </article>
          )}
        />
      ) : (
        <UpdatingRows label="Updating listings…" />
      )}

      <ListingReviewSheet
        listing={shown}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onAction={act}
        pendingAction={
          shown && pendingId === shown._id ? pendingAction : undefined
        }
      />
      {dialogs}
    </>
  )
}
