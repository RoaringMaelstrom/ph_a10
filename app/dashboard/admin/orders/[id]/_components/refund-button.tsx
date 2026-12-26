"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import type { AdminOrder } from "@/lib/admin"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import { formatPrice } from "@/lib/format"
import { buyerDisplayName, orderReference } from "@/lib/orders"

import { ReasonDialog } from "../../../_components/reason-dialog"

/**
 * Refunds a paid order in full: Stripe pays the buyer back, the order and
 * payment become `refunded` and the listing goes back on sale (S11). The
 * reason goes to the buyer and seller, so it's required.
 */
export function RefundButton({
  order,
  size = "lg",
}: {
  order: AdminOrder
  size?: "sm" | "lg"
}) {
  const router = useRouter()
  const [isRefreshing, startRefresh] = useTransition()
  const [open, setOpen] = useState(false)
  const reference = orderReference(order._id)
  const buyer = buyerDisplayName(order) ?? "the buyer"
  const amount = formatPrice(order.payment?.amount ?? order.amount)

  const refund = useMutation({
    mutationFn: (reason: string) =>
      api.patch<AdminOrder>(
        `/admin/orders/${order._id}/refund`,
        { reason },
        { auth: true }
      ),
    onSuccess: () => {
      setOpen(false)
      startRefresh(() => router.refresh())
      toast.success("Order refunded", {
        description: `${amount} is on its way back to ${buyer}. The listing is on sale again.`,
      })
    },
    onError: (error) => {
      // Already refunded, delivered or cancelled meanwhile (409), or gone
      // (404): close and show the order as it is now.
      if (
        error instanceof ApiError &&
        (error.status === 409 || error.status === 404)
      ) {
        setOpen(false)
        toast.error(error.message)
        startRefresh(() => router.refresh())
        return
      }
      // Anything else (Stripe declined, server down): keep the dialog and
      // the reason so the admin can try again.
      toast.error("Couldn’t refund the order", {
        description: getErrorMessage(error),
      })
    },
  })

  return (
    <>
      <Button
        size={size}
        variant="destructive"
        disabled={refund.isPending || isRefreshing}
        onClick={() => setOpen(true)}
      >
        <RotateCcw data-icon="inline-start" />
        Refund order
      </Button>
      <ReasonDialog
        open={open}
        onOpenChange={setOpen}
        icon={RotateCcw}
        title={`Refund ${amount} for ${reference}?`}
        description={`Stripe returns the full amount to ${buyer}’s card and “${order.listing.title}” goes back on sale. This can’t be undone.`}
        label="Reason for the refund"
        hint="The buyer and the seller both see this in their notification."
        placeholder="e.g. The seller couldn’t send the item, so the buyer gets their money back."
        confirmLabel="Refund order"
        pendingLabel="Refunding…"
        pending={refund.isPending}
        onConfirm={(reason) => refund.mutate(reason)}
      />
    </>
  )
}
