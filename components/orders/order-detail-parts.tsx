import type { LucideIcon } from "lucide-react"

import { Breadcrumbs, type Crumb } from "@/components/breadcrumbs"
import { CopyButton } from "@/components/copy-button"
import { UserAvatar } from "@/components/layout/user-avatar"
import { RatingStars } from "@/components/listings/rating-stars"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge"
import { formatDate, formatDateTime, formatPrice } from "@/lib/format"
import { orderReference, type Order, type OrderReview } from "@/lib/orders"
import { cn } from "@/lib/utils"

/**
 * Building blocks of the order details pages. Buyers, sellers and admins
 * each get their own page (different next steps and people), laid out from
 * these same parts so they read alike.
 */

export type NextStep = {
  icon: LucideIcon
  title: string
  description: string
  tone?: "default" | "muted" | "destructive"
  actions?: React.ReactNode
}

const NEXT_STEP_TONE = {
  default: "bg-secondary/60 border-primary/15",
  muted: "bg-muted/60",
  destructive: "bg-destructive/5 border-destructive/20",
}

const NEXT_STEP_ICON = {
  default: "bg-background text-primary",
  muted: "bg-background text-muted-foreground",
  destructive: "bg-background text-destructive",
}

/** What happens next, or what the reader should do, with its buttons. */
export function NextStepPanel({ step }: { step: NextStep }) {
  const tone = step.tone ?? "default"
  const Icon = step.icon
  return (
    <section
      aria-labelledby="next-step-heading"
      className={cn(
        "flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center",
        NEXT_STEP_TONE[tone]
      )}
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl shadow-sm",
          NEXT_STEP_ICON[tone]
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 id="next-step-heading" className="font-semibold">
          {step.title}
        </h2>
        <p className="text-sm text-pretty text-muted-foreground">
          {step.description}
        </p>
      </div>
      {step.actions && <div className="shrink-0">{step.actions}</div>}
    </section>
  )
}

export function DetailCard({
  id,
  title,
  children,
  className,
}: {
  id: string
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-card",
        className
      )}
    >
      <h2 id={id} className="text-base font-semibold">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** A label/value row inside a `<dl>`. */
export function Detail({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium">{children}</dd>
    </div>
  )
}

/** Breadcrumbs, "Order #REF", the placed date and both status badges. */
export function OrderDetailsHeader({
  order,
  breadcrumbs,
  actions,
}: {
  order: Order
  /** Trail up to (not including) this order. */
  breadcrumbs: Crumb[]
  /** Beside the title from `sm` up (receipt, refund…). */
  actions?: React.ReactNode
}) {
  const reference = orderReference(order._id)
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumbs items={[...breadcrumbs, { label: reference }]} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">
            Order <span className="font-mono">{reference}</span>
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>
              Placed on{" "}
              <time dateTime={order.createdAt}>
                {formatDate(order.createdAt)}
              </time>
            </span>
            <span aria-hidden="true">·</span>
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>
        {actions && (
          <div className="flex flex-wrap gap-2 self-start sm:self-auto">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

/** Item price, total and, once paid, the transaction. */
export function PaymentDetails({
  order,
  showRefund = false,
}: {
  order: Order
  /** Adds the refund date to refunded orders. */
  showRefund?: boolean
}) {
  const payment = order.payment ?? null
  return (
    <dl className="flex flex-col gap-3 text-sm">
      <Detail label="Item price">{formatPrice(order.amount)}</Detail>
      <Detail label="Delivery">
        <span className="font-normal text-muted-foreground">
          Arranged by the seller
        </span>
      </Detail>
      <div className="flex items-center justify-between gap-4 border-t pt-3 text-base font-semibold">
        <dt>Total</dt>
        <dd className="font-heading tabular-nums">
          {formatPrice(payment?.amount ?? order.amount)}
        </dd>
      </div>
      {payment && (
        <>
          <div className="flex flex-col gap-1 border-t pt-3">
            <dt className="text-muted-foreground">Transaction ID</dt>
            <dd className="flex min-w-0 items-center gap-1">
              <span className="truncate font-mono font-medium">
                {payment.transactionId}
              </span>
              <CopyButton
                value={payment.transactionId}
                label="transaction ID"
              />
            </dd>
          </div>
          <Detail label="Paid on">{formatDateTime(payment.createdAt)}</Detail>
          <Detail label="Method">Card via Stripe</Detail>
          {showRefund && order.status === "refunded" && (
            <Detail label="Refunded on">
              {formatDateTime(order.refundedAt ?? order.updatedAt)}
            </Detail>
          )}
        </>
      )}
    </dl>
  )
}

/** The buyer's star rating and comment. */
export function ReviewDetails({ review }: { review: OrderReview }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <RatingStars value={review.rating} />
        <time
          dateTime={review.createdAt}
          className="text-sm text-muted-foreground"
        >
          {formatDate(review.createdAt)}
        </time>
      </div>
      <p className="text-sm text-pretty break-words whitespace-pre-line">
        {review.comment}
      </p>
    </>
  )
}

/** Avatar, name and a second line (shop owner, email…), or a closed note. */
export function PersonSummary({
  person,
  name,
  secondary,
  closedText,
  children,
}: {
  person: { name: string; image?: string | null } | null | undefined
  /** Shown name; defaults to the person's own. */
  name?: string | null
  secondary?: React.ReactNode
  closedText: string
  /** Extra lines under the name (links, contact details). */
  children?: React.ReactNode
}) {
  if (!person) {
    return <p className="text-sm text-muted-foreground">{closedText}</p>
  }
  const shown = name || person.name
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <UserAvatar name={shown} image={person.image} size="lg" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{shown}</span>
          {secondary && (
            <span className="truncate text-sm text-muted-foreground">
              {secondary}
            </span>
          )}
        </div>
      </div>
      {children}
    </div>
  )
}
