"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { CreditCard, Eye, PackageCheck, Star, XCircle } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { ReviewDialog } from "@/components/orders/review-dialog"
import { Button } from "@/components/ui/button"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import {
  canMarkDelivered,
  canPay,
  canReview,
  checkoutPath,
  orderReference,
  sellerDisplayName,
  type Order,
} from "@/lib/orders"
import { cn } from "@/lib/utils"

/**
 * What the buyer can do with an order right now: pay for it, confirm the
 * delivery or review it, plus (with `showCancel`) cancel an unpaid order.
 * Each change asks the API, then refreshes the page's Server Components so
 * badges, timeline and totals catch up. Renders nothing when there's
 * nothing to do and no `detailHref`.
 */
export function OrderActions({
  order,
  size = "sm",
  detailHref,
  showCancel = false,
  className,
}: {
  order: Order
  size?: "sm" | "lg"
  /** Adds a View button linking to the order. */
  detailHref?: string
  showCancel?: boolean
  className?: string
}) {
  const router = useRouter()
  const [isRefreshing, startRefresh] = useTransition()
  const [confirm, setConfirm] = useState<"deliver" | "cancel" | null>(null)
  // Kept apart from `confirm` so the dialog keeps its text while closing.
  const [dialog, setDialog] = useState<"deliver" | "cancel">("deliver")
  const [reviewOpen, setReviewOpen] = useState(false)
  const reference = orderReference(order._id)
  const seller = sellerDisplayName(order)

  function refresh() {
    startRefresh(() => router.refresh())
  }

  const transition = useMutation({
    mutationFn: (action: "deliver" | "cancel") =>
      api.patch<Order>(`/orders/${order._id}/${action}`, undefined, {
        auth: true,
      }),
    onSuccess: (_data, action) => {
      setConfirm(null)
      refresh()
      if (action === "deliver") {
        toast.success("Marked as delivered", {
          description: "Thanks for confirming. You can review the seller now.",
          action: {
            label: "Leave a review",
            onClick: () => setReviewOpen(true),
          },
        })
      } else {
        toast.success("Order cancelled", {
          description: `${reference} is cancelled. You weren’t charged.`,
        })
      }
    },
    onError: (error) => {
      setConfirm(null)
      // The order moved on elsewhere (409) or is gone (404): show the
      // API's reason and the order as it is now.
      if (
        error instanceof ApiError &&
        (error.status === 409 || error.status === 404)
      ) {
        toast.error(error.message)
        refresh()
        return
      }
      toast.error("Couldn’t update the order", {
        description: getErrorMessage(error),
      })
    },
  })

  function ask(action: "deliver" | "cancel") {
    setDialog(action)
    setConfirm(action)
  }

  const busy = transition.isPending || isRefreshing
  const buttonSize = size === "lg" ? "lg" : "sm"
  const payable = canPay(order)
  const deliverable = canMarkDelivered(order)
  const reviewable = canReview(order)

  if (!payable && !deliverable && !reviewable && !detailHref) return null

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {payable && (
        <Button
          size={buttonSize}
          nativeButton={false}
          render={<Link href={checkoutPath(order.listing._id, order._id)} />}
        >
          <CreditCard data-icon="inline-start" />
          Complete payment
        </Button>
      )}
      {payable && showCancel && (
        <Button
          size={buttonSize}
          variant="outline"
          disabled={busy}
          onClick={() => ask("cancel")}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <XCircle data-icon="inline-start" />
          Cancel order
        </Button>
      )}
      {deliverable && (
        <Button
          size={buttonSize}
          disabled={busy}
          onClick={() => ask("deliver")}
        >
          <PackageCheck data-icon="inline-start" />
          Mark as delivered
        </Button>
      )}
      {reviewable && (
        <Button
          size={buttonSize}
          disabled={busy}
          onClick={() => setReviewOpen(true)}
        >
          <Star data-icon="inline-start" />
          Leave a review
        </Button>
      )}
      {detailHref && (
        <Button
          size={buttonSize}
          variant="outline"
          nativeButton={false}
          render={<Link href={detailHref} />}
          aria-label={`View order ${reference}`}
        >
          <Eye data-icon="inline-start" />
          View
        </Button>
      )}

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        pending={transition.isPending}
        onConfirm={() => transition.mutate(dialog)}
        {...(dialog === "deliver"
          ? {
              icon: PackageCheck,
              title: "Has your item arrived?",
              description: `Only confirm once you have “${order.listing.title}” in hand. This completes order ${reference}${seller ? ` with ${seller}` : ""} and can’t be undone.`,
              confirmLabel: "Yes, I received it",
              pendingLabel: "Confirming…",
              cancelLabel: "Not yet",
            }
          : {
              icon: XCircle,
              destructive: true,
              title: `Cancel order ${reference}?`,
              description: `You haven’t paid for “${order.listing.title}”, so nothing will be charged. To buy it later, place a new order.`,
              confirmLabel: "Cancel order",
              pendingLabel: "Cancelling…",
              cancelLabel: "Keep order",
            })}
      />

      {reviewable || reviewOpen ? (
        <ReviewDialog
          order={order}
          open={reviewOpen}
          onOpenChange={setReviewOpen}
          onDone={refresh}
        />
      ) : null}
    </div>
  )
}
