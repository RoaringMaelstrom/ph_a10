import Link from "next/link"
import {
  CircleX,
  CreditCard,
  PackageOpen,
  RotateCcw,
  Star,
  Truck,
  type LucideIcon,
} from "lucide-react"

import { Breadcrumbs, type Crumb } from "@/components/breadcrumbs"
import { CopyButton } from "@/components/copy-button"
import { UserAvatar } from "@/components/layout/user-avatar"
import { RatingStars } from "@/components/listings/rating-stars"
import { OrderActions } from "@/components/orders/order-actions"
import { OrderItem } from "@/components/orders/order-item"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge"
import { OrderTimeline } from "@/components/orders/order-timeline"
import { ReceiptButton } from "@/components/orders/receipt-button"
import { ShippingAddressView } from "@/components/orders/shipping-address-view"
import { Button } from "@/components/ui/button"
import { formatDate, formatDateTime, formatPrice } from "@/lib/format"
import {
  canPay,
  hasReceipt,
  orderReference,
  sellerDisplayName,
  type Order,
} from "@/lib/orders"
import { cn } from "@/lib/utils"

type NextStep = {
  icon: LucideIcon
  title: string
  description: string
  tone?: "default" | "muted" | "destructive"
  actions?: React.ReactNode
}

/** What the buyer is waiting for, or should do, at this point. */
function nextStep(order: Order): NextStep | null {
  const seller = sellerDisplayName(order) ?? "The seller"

  if (canPay(order)) {
    return {
      icon: CreditCard,
      title: "Finish paying to confirm your order",
      description:
        "The item stays on sale until you pay, so someone else could buy it first.",
      actions: <OrderActions order={order} size="lg" showCancel />,
    }
  }

  switch (order.status) {
    case "confirmed":
      return {
        icon: PackageOpen,
        title: "The seller is preparing your item",
        description: `${seller} has your order. We’ll notify you as soon as it ships.`,
      }
    case "shipped":
      return {
        icon: Truck,
        title: "Your item is on its way",
        description:
          "Once it arrives and you’ve checked it, confirm the delivery. Then you can review the seller.",
        actions: <OrderActions order={order} size="lg" />,
      }
    case "delivered":
      return order.review
        ? null
        : {
            icon: Star,
            title: "How was your purchase?",
            description: `Rate ${seller} to help other buyers know who to trust.`,
            actions: <OrderActions order={order} size="lg" />,
          }
    case "cancelled":
      return {
        icon: CircleX,
        tone: "destructive",
        title: "This order was cancelled",
        description:
          order.paymentStatus === "paid" || order.paymentStatus === "refunded"
            ? "Your payment is being refunded to your card."
            : "No payment was taken.",
        actions: (
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href="/listings" />}
          >
            Browse listings
          </Button>
        ),
      }
    case "refunded":
      return {
        icon: RotateCcw,
        tone: "muted",
        title: "This order was refunded",
        description: `${formatPrice(order.payment?.amount ?? order.amount)} went back to your card. Banks can take 5–10 working days to show it.`,
      }
    default:
      return null
  }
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

function NextStepPanel({ step }: { step: NextStep }) {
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

function Card({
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

function Detail({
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

/**
 * One order as its buyer sees it: what's next, the item, the timeline,
 * payment, seller and delivery address, and the review once written.
 */
export function BuyerOrderDetails({
  order,
  breadcrumbs,
}: {
  order: Order
  /** Trail up to (not including) this order. */
  breadcrumbs: Crumb[]
}) {
  const reference = orderReference(order._id)
  const seller = sellerDisplayName(order)
  const step = nextStep(order)
  const listingHref = order.listing.isDeleted
    ? undefined
    : `/listings/${order.listing._id}`
  const payment = order.payment ?? null

  return (
    <div className="flex flex-col gap-6">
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
          {hasReceipt(order) && (
            <div className="self-start sm:self-auto">
              <ReceiptButton order={order} />
            </div>
          )}
        </div>
      </div>

      {step && <NextStepPanel step={step} />}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card id="item-heading" title="Item">
            <OrderItem
              title={order.listing.title}
              image={order.listing.image}
              price={order.amount}
              sellerName={seller}
              condition={order.listing.condition}
              href={listingHref}
            />
            {order.listing.isDeleted && (
              <p className="text-sm text-muted-foreground">
                The seller has since removed this listing. Your order and its
                details are kept.
              </p>
            )}
          </Card>

          <Card id="timeline-heading" title="Order progress">
            <OrderTimeline order={order} />
          </Card>

          {order.review && (
            <Card id="review-heading" title="Your review">
              <div className="flex flex-wrap items-center gap-3">
                <RatingStars value={order.review.rating} />
                <time
                  dateTime={order.review.createdAt}
                  className="text-sm text-muted-foreground"
                >
                  {formatDate(order.review.createdAt)}
                </time>
              </div>
              <p className="text-sm text-pretty break-words whitespace-pre-line">
                {order.review.comment}
              </p>
            </Card>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card id="payment-heading" title="Payment">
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
                  <Detail label="Paid on">
                    {formatDateTime(payment.createdAt)}
                  </Detail>
                  <Detail label="Method">Card via Stripe</Detail>
                </>
              )}
            </dl>
          </Card>

          <Card id="seller-heading" title="Seller">
            {order.seller ? (
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={seller ?? order.seller.name}
                  image={order.seller.image}
                  size="lg"
                />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{seller}</span>
                  {order.seller.businessName && (
                    <span className="truncate text-sm text-muted-foreground">
                      {order.seller.name}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                This seller’s account has been closed.
              </p>
            )}
          </Card>

          <Card id="delivery-heading" title="Delivery address">
            <ShippingAddressView address={order.shippingAddress} />
          </Card>
        </div>
      </div>
    </div>
  )
}
