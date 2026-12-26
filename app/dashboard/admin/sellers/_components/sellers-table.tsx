"use client"

import * as React from "react"
import Link from "next/link"
import { ClipboardCheck, FileSearch } from "lucide-react"

import { DataTable, type DataTableColumn } from "@/components/data-table"
import { UserAvatar } from "@/components/layout/user-avatar"
import { Button } from "@/components/ui/button"
import {
  adminUserPath,
  type AdminSeller,
  type AdminUser,
  type SellerView,
} from "@/lib/admin"
import { formatDate, formatNumber, formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

import { AccountActionsMenu } from "../../_components/account-actions-menu"
import { AccountStatusBadge } from "../../_components/account-badges"
import { UpdatingRows } from "../../_components/result-states"
import {
  accountActionsFor,
  useAccountModeration,
} from "../../_components/use-account-moderation"
import { useRowUpdates } from "../../_components/use-row-updates"
import { ApplicationReviewSheet } from "./application-review-sheet"

/** Whether a seller still belongs in the current tab after an action. */
function inView(view: SellerView, seller: AdminSeller): boolean {
  switch (view) {
    case "pending":
      return seller.application?.status === "pending"
    case "approved":
      return seller.sellerStatus === "approved" && !seller.isSuspended
    case "suspended":
      return seller.sellerStatus === "approved" && seller.isSuspended
    case "rejected":
      return seller.sellerStatus !== "approved"
  }
}

function businessOf(seller: AdminSeller): string | null {
  return seller.businessName ?? seller.application?.businessName ?? null
}

function SellerCell({ seller }: { seller: AdminSeller }) {
  const business = businessOf(seller)
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar name={seller.name} image={seller.image} />
      <div className="flex min-w-0 flex-col">
        <Link
          href={adminUserPath(seller._id)}
          className="truncate font-medium underline-offset-4 hover:underline"
        >
          {seller.name}
        </Link>
        <span className="truncate text-xs text-muted-foreground">
          {business ? `${business} · ${seller.email}` : seller.email}
        </span>
      </div>
    </div>
  )
}

function ListingsCount({ seller }: { seller: AdminSeller }) {
  return (
    <span className="tabular-nums">
      <span className="font-medium">
        {formatNumber(seller.stats.liveListings)}
      </span>
      <span className="text-muted-foreground">
        {" "}
        of {formatNumber(seller.stats.listings)}
      </span>
    </span>
  )
}

/**
 * Seller accounts for one tab. Applications awaiting review open in a side
 * sheet; approved and suspended sellers get their stats and the account
 * actions (pause selling, reinstate, ban).
 */
export function SellersTable({
  sellers,
  view,
}: {
  sellers: AdminSeller[]
  view: SellerView
}) {
  const { rows, apply, isRefreshing } = useRowUpdates(sellers)
  const [reviewing, setReviewing] = React.useState<AdminSeller | null>(null)
  const [sheetOpen, setSheetOpen] = React.useState(false)

  function update(id: string, patch: Partial<AdminSeller>) {
    const current = rows.find((row) => row._id === id)
    if (!current) return
    apply(id, inView(view, { ...current, ...patch }) ? patch : "removed")
  }

  const { request, dialogs, pendingId } = useAccountModeration({
    onDone: (target, patch: Partial<AdminUser>) => update(target._id, patch),
  })

  function review(seller: AdminSeller) {
    setReviewing(seller)
    setSheetOpen(true)
  }

  function menu(seller: AdminSeller) {
    return (
      <AccountActionsMenu
        user={seller}
        // Pending applications are decided in the review sheet.
        actions={accountActionsFor(seller).filter(
          (action) => view !== "pending" || action === "ban"
        )}
        onAction={(action) => request(action, seller)}
        pending={pendingId === seller._id}
        showListings={seller.role === "seller"}
      />
    )
  }

  function reviewButton(seller: AdminSeller, { block }: { block: boolean }) {
    const isPending = view === "pending"
    return (
      <Button
        size="sm"
        variant={isPending ? "default" : "outline"}
        onClick={() => review(seller)}
        className={cn(block && "flex-1")}
        aria-label={
          block
            ? undefined
            : `${isPending ? "Review" : "View"} ${seller.name}’s application`
        }
      >
        {isPending ? (
          <ClipboardCheck data-icon="inline-start" />
        ) : (
          <FileSearch data-icon="inline-start" />
        )}
        {isPending ? "Review" : "Application"}
      </Button>
    )
  }

  const hasApplication = view === "pending" || view === "rejected"

  const account: DataTableColumn<AdminSeller> = {
    id: "seller",
    header: view === "pending" || view === "rejected" ? "Applicant" : "Seller",
    className: "max-w-80",
    cell: (seller) => <SellerCell seller={seller} />,
  }

  const actions: DataTableColumn<AdminSeller> = {
    id: "actions",
    header: <span className="sr-only">Actions</span>,
    className: "w-px text-right",
    cell: (seller) => (
      <div className="flex items-center justify-end gap-1">
        {hasApplication &&
          seller.application &&
          reviewButton(seller, { block: false })}
        {menu(seller)}
      </div>
    ),
  }

  const columns: DataTableColumn<AdminSeller>[] = hasApplication
    ? [
        account,
        {
          id: "phone",
          header: "Phone",
          className: "text-muted-foreground",
          cell: (seller) => seller.application?.phone ?? seller.phone ?? "—",
        },
        view === "pending"
          ? {
              id: "sent",
              header: "Sent",
              className: "text-muted-foreground",
              cell: (seller) =>
                seller.application?.submittedAt ? (
                  <time dateTime={seller.application.submittedAt}>
                    {formatDate(seller.application.submittedAt)}
                  </time>
                ) : (
                  "—"
                ),
            }
          : {
              id: "reason",
              header: "Reason",
              className: "max-w-72 whitespace-normal",
              cell: (seller) => (
                <span className="line-clamp-2 text-sm text-muted-foreground">
                  {seller.application?.rejectionReason ?? "—"}
                </span>
              ),
            },
        actions,
      ]
    : [
        account,
        {
          id: "listings",
          header: "Live listings",
          className: "text-right",
          cell: (seller) => <ListingsCount seller={seller} />,
        },
        {
          id: "sales",
          header: "Sold",
          className: "text-right tabular-nums",
          cell: (seller) => formatNumber(seller.stats.sales),
        },
        {
          id: "revenue",
          header: "Revenue",
          className: "text-right tabular-nums",
          cell: (seller) => (
            <span className="font-medium">
              {formatPrice(seller.stats.revenue)}
            </span>
          ),
        },
        {
          id: "status",
          header: "Status",
          cell: (seller) => <AccountStatusBadge user={seller} />,
        },
        actions,
      ]

  return (
    <>
      {rows.length ? (
        <DataTable
          caption={
            view === "pending"
              ? "Seller applications awaiting review"
              : `${view[0].toUpperCase()}${view.slice(1)} sellers`
          }
          columns={columns}
          rows={rows}
          getRowKey={(seller) => seller._id}
          className={cn(isRefreshing && "opacity-70 transition-opacity")}
          renderCard={(seller) => (
            <article className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <SellerCell seller={seller} />
                {menu(seller)}
              </div>
              {hasApplication ? (
                <>
                  {view === "rejected" &&
                    seller.application?.rejectionReason && (
                      <p className="line-clamp-3 text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">
                          Reason:
                        </span>{" "}
                        {seller.application.rejectionReason}
                      </p>
                    )}
                  <div className="flex items-center justify-between gap-3 border-t pt-3">
                    {view === "pending" && seller.application?.submittedAt && (
                      <span className="text-xs text-muted-foreground">
                        Sent{" "}
                        <time dateTime={seller.application.submittedAt}>
                          {formatDate(seller.application.submittedAt)}
                        </time>
                      </span>
                    )}
                    {seller.application &&
                      reviewButton(seller, { block: view !== "pending" })}
                  </div>
                </>
              ) : (
                <>
                  <AccountStatusBadge user={seller} className="self-start" />
                  <dl className="grid grid-cols-3 gap-2 border-t pt-3 text-center">
                    <div>
                      <dt className="text-xs text-muted-foreground">Live</dt>
                      <dd className="text-sm">
                        <ListingsCount seller={seller} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Sold</dt>
                      <dd className="text-sm font-medium tabular-nums">
                        {formatNumber(seller.stats.sales)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Revenue</dt>
                      <dd className="text-sm font-medium tabular-nums">
                        {formatPrice(seller.stats.revenue)}
                      </dd>
                    </div>
                  </dl>
                </>
              )}
            </article>
          )}
        />
      ) : (
        <UpdatingRows label="Updating sellers…" />
      )}

      <ApplicationReviewSheet
        seller={reviewing}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onDecided={(seller, outcome) => {
          if (outcome === "approved") {
            update(seller._id, {
              role: "seller",
              sellerStatus: "approved",
              application: seller.application && {
                ...seller.application,
                status: "approved",
              },
            })
          } else if (outcome === "rejected") {
            update(seller._id, {
              sellerStatus:
                seller.role === "seller" ? "rejected" : seller.sellerStatus,
              application: seller.application && {
                ...seller.application,
                status: "rejected",
              },
            })
          } else {
            update(seller._id, {})
          }
        }}
      />
      {dialogs}
    </>
  )
}
