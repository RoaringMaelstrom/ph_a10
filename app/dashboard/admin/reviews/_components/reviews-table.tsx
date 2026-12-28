"use client"

import * as React from "react"
import Link from "next/link"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { RatingStars } from "@/components/listings/rating-stars"
import { Button } from "@/components/ui/button"
import { adminOrderPath, adminUserPath, type AdminReview } from "@/lib/admin"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { orderReference } from "@/lib/orders"
import { cn } from "@/lib/utils"

import { UpdatingRows } from "../../_components/result-states"
import { useRowUpdates } from "../../_components/use-row-updates"

function Person({
  person,
  name,
}: {
  person: { _id: string; name: string } | null
  name?: string | null
}) {
  if (!person) {
    return <span className="text-muted-foreground">Deleted account</span>
  }
  return (
    <Link
      href={adminUserPath(person._id)}
      className="block truncate underline-offset-4 hover:underline"
    >
      {name || person.name}
    </Link>
  )
}

function OrderCell({ review }: { review: AdminReview }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="truncate font-medium">
        {review.listing?.title ?? "Deleted listing"}
      </span>
      <Link
        href={adminOrderPath(review.orderId)}
        className="self-start font-mono text-xs text-muted-foreground underline-offset-4 hover:underline"
      >
        {orderReference(review.orderId)}
      </Link>
    </div>
  )
}

function ReviewText({ review }: { review: AdminReview }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <RatingStars value={review.rating} />
        <time
          dateTime={review.createdAt}
          className="text-xs text-muted-foreground"
        >
          {formatDate(review.createdAt)}
        </time>
      </div>
      {/* Shown in full: a moderator has to read all of it. */}
      <p className="text-sm text-pretty break-words whitespace-pre-line">
        {review.comment}
      </p>
    </div>
  )
}

/** Every review, with a confirmed "remove" for abusive or fake ones. */
export function ReviewsTable({ reviews }: { reviews: AdminReview[] }) {
  const { rows, apply, isRefreshing } = useRowUpdates(reviews)
  // The row stays set while the dialog animates closed, so its text holds.
  const [removing, setRemoving] = React.useState<AdminReview | null>(null)
  const [open, setOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)

  async function confirmRemove() {
    if (!removing) return
    setPending(true)
    try {
      await api.delete(`/admin/reviews/${removing._id}`, { auth: true })
      toast.success("Review removed")
      setOpen(false)
      apply(removing._id, "removed")
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        // Another admin got there first.
        toast.info("This review was already removed")
        setOpen(false)
        apply(removing._id, "removed")
      } else {
        toast.error(getErrorMessage(error))
      }
    } finally {
      setPending(false)
    }
  }

  const removeButton = (review: AdminReview) => (
    <Button
      variant="ghost"
      size="icon-sm"
      className="text-destructive hover:text-destructive"
      aria-label={`Remove the review by ${review.reviewer?.name ?? "a deleted account"}`}
      onClick={() => {
        setRemoving(review)
        setOpen(true)
      }}
    >
      <Trash2 aria-hidden="true" />
    </Button>
  )

  const sellerName = (review: AdminReview) =>
    review.seller?.businessName || review.seller?.name

  const columns: DataTableColumn<AdminReview>[] = [
    {
      id: "review",
      header: "Review",
      className: "min-w-72 whitespace-normal [&:is(td)]:align-top",
      cell: (review) => <ReviewText review={review} />,
    },
    {
      id: "order",
      header: "Order",
      className: "max-w-48 [&:is(td)]:align-top",
      cell: (review) => <OrderCell review={review} />,
    },
    {
      id: "reviewer",
      header: "Reviewer",
      className: "max-w-40 [&:is(td)]:align-top",
      cell: (review) => <Person person={review.reviewer} />,
    },
    {
      id: "seller",
      header: "Seller",
      className: "max-w-40 [&:is(td)]:align-top",
      cell: (review) => (
        <Person person={review.seller} name={sellerName(review)} />
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "w-px text-right [&:is(td)]:align-top",
      cell: removeButton,
    },
  ]

  return (
    <>
      {rows.length ? (
        <DataTable
          caption="Reviews"
          columns={columns}
          rows={rows}
          getRowKey={(review) => review._id}
          className={cn(isRefreshing && "opacity-70 transition-opacity")}
          renderCard={(review) => (
            <article className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <OrderCell review={review} />
                {removeButton(review)}
              </div>
              <ReviewText review={review} />
              <dl className="grid grid-cols-2 gap-3 border-t pt-3 text-sm">
                <div className="flex min-w-0 flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">Reviewer</dt>
                  <dd className="min-w-0">
                    <Person person={review.reviewer} />
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">Seller</dt>
                  <dd className="min-w-0">
                    <Person person={review.seller} name={sellerName(review)} />
                  </dd>
                </div>
              </dl>
            </article>
          )}
        />
      ) : (
        <UpdatingRows label="Updating reviews…" />
      )}

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Remove this review?"
        description="It’s deleted for good and no longer counts towards the seller’s rating."
        confirmLabel="Remove review"
        pendingLabel="Removing…"
        destructive
        icon={Trash2}
        pending={pending}
        onConfirm={confirmRemove}
      />
    </>
  )
}
