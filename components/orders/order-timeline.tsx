import {
  CircleCheck,
  CircleX,
  CreditCard,
  PackageCheck,
  Receipt,
  RotateCcw,
  Truck,
  type LucideIcon,
} from "lucide-react"

import { formatDateTime } from "@/lib/format"
import type { Order } from "@/lib/orders"
import { cn } from "@/lib/utils"

type StepState = "done" | "current" | "upcoming" | "stopped"

type Step = {
  key: string
  label: string
  icon: LucideIcon
  state: StepState
  /** When the step happened; missing for steps still to come. */
  at?: string | null
  detail?: string
}

const isPaid = (order: Order) =>
  order.paymentStatus === "paid" || order.paymentStatus === "refunded"

/** Whose page the timeline is on: the hints speak to that person. */
export type TimelinePerspective = "buyer" | "seller" | "admin"

type Hints = {
  cancelledPaid: string
  cancelledUnpaid: string
  awaitingPayment: string
  awaitingShipment: string
  awaitingDelivery: string
  refunded: string
}

const HINTS: Record<TimelinePerspective, Hints> = {
  buyer: {
    cancelledPaid: "The payment will be refunded to your card.",
    cancelledUnpaid: "No payment was taken.",
    awaitingPayment: "Waiting for your payment.",
    awaitingShipment: "The seller is getting your item ready.",
    awaitingDelivery: "On its way. Confirm here once it arrives.",
    refunded: "The full amount went back to your card.",
  },
  seller: {
    cancelledPaid: "The buyer’s payment is being refunded.",
    cancelledUnpaid: "The buyer cancelled before paying.",
    awaitingPayment: "Waiting for the buyer’s payment.",
    awaitingShipment: "Pack the item, send it and mark it as shipped.",
    awaitingDelivery: "On its way. The buyer confirms once it arrives.",
    refunded:
      "The buyer got their money back and the listing is on sale again.",
  },
  admin: {
    cancelledPaid: "The payment is being refunded.",
    cancelledUnpaid: "Cancelled before any payment was taken.",
    awaitingPayment: "Waiting for the buyer to pay.",
    awaitingShipment: "Waiting for the seller to ship.",
    awaitingDelivery: "Waiting for the buyer to confirm delivery.",
    refunded: "The full amount went back to the buyer’s card.",
  },
}

/**
 * The steps an order has been through and the ones still ahead. A
 * cancelled or refunded order stops at that step instead.
 */
function buildSteps(order: Order, hints: Hints): Step[] {
  const placed: Step = {
    key: "placed",
    label: "Order placed",
    icon: Receipt,
    state: "done",
    at: order.createdAt,
  }

  if (order.status === "cancelled") {
    return [
      placed,
      {
        key: "cancelled",
        label: "Order cancelled",
        icon: CircleX,
        state: "stopped",
        at: order.cancelledAt ?? order.updatedAt,
        detail: isPaid(order) ? hints.cancelledPaid : hints.cancelledUnpaid,
      },
    ]
  }

  const paid = isPaid(order)
  const shipped = Boolean(order.shippedAt) || order.status === "delivered"
  const delivered = order.status === "delivered"

  const steps: Step[] = [
    placed,
    {
      key: "paid",
      label: "Payment confirmed",
      icon: CreditCard,
      state: paid ? "done" : "current",
      at: paid ? (order.paidAt ?? order.payment?.createdAt) : null,
      detail: paid ? undefined : hints.awaitingPayment,
    },
    {
      key: "shipped",
      label: "Shipped",
      icon: Truck,
      state: shipped ? "done" : paid ? "current" : "upcoming",
      at: order.shippedAt,
      detail: !shipped && paid ? hints.awaitingShipment : undefined,
    },
  ]

  if (order.status === "refunded") {
    steps.push({
      key: "refunded",
      label: "Refunded",
      icon: RotateCcw,
      state: "stopped",
      at: order.refundedAt ?? order.updatedAt,
      detail: hints.refunded,
    })
    // Steps after a refund never happened: drop the ones still to come.
    return steps.filter((step) => step.state !== "current")
  }

  steps.push({
    key: "delivered",
    label: "Delivered",
    icon: PackageCheck,
    state: delivered ? "done" : shipped ? "current" : "upcoming",
    at: order.deliveredAt,
    detail: !delivered && shipped ? hints.awaitingDelivery : undefined,
  })
  return steps
}

const DOT: Record<StepState, string> = {
  done: "bg-primary text-primary-foreground",
  current: "bg-secondary text-primary ring-4 ring-secondary/60",
  upcoming: "border bg-background text-muted-foreground",
  stopped: "bg-destructive/10 text-destructive",
}

/** Vertical order timeline: placed → paid → shipped → delivered. */
export function OrderTimeline({
  order,
  perspective = "buyer",
  className,
}: {
  order: Order
  perspective?: TimelinePerspective
  className?: string
}) {
  const steps = buildSteps(order, HINTS[perspective])

  return (
    <ol className={cn("flex flex-col", className)}>
      {steps.map((step, index) => {
        const Icon = step.state === "done" ? CircleCheck : step.icon
        const last = index === steps.length - 1
        return (
          <li
            key={step.key}
            aria-current={step.state === "current" ? "step" : undefined}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-9 bottom-1 left-[17px] w-0.5 rounded-full",
                  step.state === "done" ? "bg-primary" : "bg-border"
                )}
              />
            )}
            <span
              className={cn(
                "relative flex size-9 shrink-0 items-center justify-center rounded-full",
                DOT[step.state]
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5 pt-1.5">
              <p
                className={cn(
                  "text-sm font-medium",
                  step.state === "upcoming" && "text-muted-foreground",
                  step.state === "stopped" && "text-destructive"
                )}
              >
                {step.label}
                <span className="sr-only">
                  {step.state === "done" && " (done)"}
                  {step.state === "current" && " (in progress)"}
                  {step.state === "upcoming" && " (not yet)"}
                </span>
              </p>
              {step.at && (
                <time
                  dateTime={step.at}
                  className="text-xs text-muted-foreground"
                >
                  {formatDateTime(step.at)}
                </time>
              )}
              {step.detail && (
                <p className="text-sm text-pretty text-muted-foreground">
                  {step.detail}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
