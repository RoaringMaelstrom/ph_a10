"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { Eye, PackageCheck, Truck } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { Button } from "@/components/ui/button"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import {
  buyerDisplayName,
  canSellerMarkDelivered,
  canShip,
  orderReference,
  type Order,
} from "@/lib/orders"
import { cn } from "@/lib/utils"

type SaleAction = "ship" | "deliver"

/**
 * What the seller can do with a sale: mark a paid order as shipped, or a
 * shipped one as delivered (handed over in person, or the buyer forgot to
 * confirm). Both ask first: the buyer is notified and neither can be
 * undone. Renders nothing when there's nothing to do and no `detailHref`.
 */
export function SaleActions({
  order,
  size = "sm",
  detailHref,
  showDeliver = false,
  className,
}: {
  order: Order
  size?: "sm" | "lg"
  /** Adds a View button linking to the sale. */
  detailHref?: string
  /** Offers "Mark as delivered" on shipped orders (details page only). */
  showDeliver?: boolean
  className?: string
}) {
  const router = useRouter()
  const [isRefreshing, startRefresh] = useTransition()
  const [confirm, setConfirm] = useState<SaleAction | null>(null)
  // Kept apart from `confirm` so the dialog keeps its text while closing.
  const [dialog, setDialog] = useState<SaleAction>("ship")
  const reference = orderReference(order._id)
  const buyer = buyerDisplayName(order) ?? "The buyer"

  const transition = useMutation({
    mutationFn: (action: SaleAction) =>
      api.patch<Order>(`/orders/${order._id}/${action}`, undefined, {
        auth: true,
      }),
    onSuccess: (_data, action) => {
      setConfirm(null)
      startRefresh(() => router.refresh())
      toast.success(
        action === "ship" ? "Marked as shipped" : "Marked as delivered",
        {
          description:
            action === "ship"
              ? `${buyer} has been told ${reference} is on its way.`
              : `${reference} is complete. ${buyer} can now review you.`,
        }
      )
    },
    onError: (error) => {
      setConfirm(null)
      // The order moved on elsewhere (409), e.g. the buyer confirmed it or
      // an admin refunded it, or it's gone (404): show the order as it is.
      if (
        error instanceof ApiError &&
        (error.status === 409 || error.status === 404)
      ) {
        toast.error(error.message)
        startRefresh(() => router.refresh())
        return
      }
      toast.error("Couldn’t update the order", {
        description: getErrorMessage(error),
      })
    },
  })

  function ask(action: SaleAction) {
    setDialog(action)
    setConfirm(action)
  }

  const busy = transition.isPending || isRefreshing
  const buttonSize = size === "lg" ? "lg" : "sm"
  const shippable = canShip(order)
  const deliverable = showDeliver && canSellerMarkDelivered(order)

  if (!shippable && !deliverable && !detailHref) return null

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {shippable && (
        <Button size={buttonSize} disabled={busy} onClick={() => ask("ship")}>
          <Truck data-icon="inline-start" />
          Mark as shipped
        </Button>
      )}
      {deliverable && (
        <Button
          size={buttonSize}
          variant="outline"
          disabled={busy}
          onClick={() => ask("deliver")}
        >
          <PackageCheck data-icon="inline-start" />
          Mark as delivered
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
        {...(dialog === "ship"
          ? {
              icon: Truck,
              title: `Mark ${reference} as shipped?`,
              description: `Only confirm once “${order.listing.title}” has left your hands, on its way to ${order.shippingAddress.city}. ${buyer} will be notified.`,
              confirmLabel: "Yes, it’s shipped",
              pendingLabel: "Updating…",
              cancelLabel: "Not yet",
            }
          : {
              icon: PackageCheck,
              title: `Mark ${reference} as delivered?`,
              description: `Only do this if ${buyer} has the item, for example after handing it over in person. It completes the order and can’t be undone.`,
              confirmLabel: "Yes, it’s delivered",
              pendingLabel: "Updating…",
              cancelLabel: "Not yet",
            })}
      />
    </div>
  )
}
