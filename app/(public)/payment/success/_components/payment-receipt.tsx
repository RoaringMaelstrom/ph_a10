import Link from "next/link"
import { CircleCheck } from "lucide-react"

import { CopyButton } from "@/components/copy-button"
import { OrderItem } from "@/components/orders/order-item"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge"
import { ShippingAddressView } from "@/components/orders/shipping-address-view"
import { Button } from "@/components/ui/button"
import { formatDateTime, formatPrice } from "@/lib/format"
import { orderReference, type Order, type Payment } from "@/lib/orders"

const NEXT_STEPS = [
  "The seller packs your item and marks it as shipped.",
  "When it arrives, confirm the delivery from your orders.",
  "Then leave a review to help other buyers.",
]

export function PaymentReceipt({
  order,
  payment,
  buyerName,
  orderHref,
}: {
  order: Order
  payment: Payment | null
  buyerName: string
  orderHref: string
}) {
  const firstName = buyerName.trim().split(/\s+/)[0]
  const sellerName = order.seller?.businessName || order.seller?.name

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-success/15 text-success">
          <CircleCheck className="size-8" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold tracking-wide text-success uppercase">
            Payment successful
          </p>
          <h1 className="text-3xl font-bold text-balance sm:text-4xl">
            {firstName ? `Thank you, ${firstName}!` : "Thank you!"}
          </h1>
          <p className="text-pretty text-muted-foreground">
            Your order is confirmed and{" "}
            {sellerName ? <strong>{sellerName}</strong> : "the seller"} has been
            told to get it ready.
          </p>
        </div>
      </div>

      <section
        aria-labelledby="receipt-heading"
        className="flex flex-col gap-6 rounded-2xl border bg-card p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="receipt-heading" className="text-lg font-semibold">
            Receipt
          </h2>
          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-muted-foreground">Transaction ID</dt>
            <dd className="flex min-w-0 items-center gap-1">
              {payment ? (
                <>
                  <span className="truncate font-mono font-medium">
                    {payment.transactionId}
                  </span>
                  <CopyButton
                    value={payment.transactionId}
                    label="transaction ID"
                  />
                </>
              ) : (
                <span className="text-muted-foreground">Being issued</span>
              )}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground">Order</dt>
            <dd className="font-mono font-medium">
              {orderReference(order._id)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground">Paid on</dt>
            <dd className="font-medium">
              {formatDateTime(payment?.createdAt ?? order.updatedAt)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground">Payment method</dt>
            <dd className="font-medium">Card via Stripe</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-4 border-t pt-5">
          <OrderItem
            title={order.listing.title}
            image={order.listing.image}
            price={order.amount}
            sellerName={sellerName}
            condition={order.listing.condition}
          />
          <div className="flex justify-between gap-4 border-t pt-4 font-semibold">
            <span>Total paid</span>
            <span className="font-heading tabular-nums">
              {formatPrice(payment?.amount ?? order.amount)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t pt-5">
          <h3 className="text-sm font-semibold">Delivering to</h3>
          <ShippingAddressView address={order.shippingAddress} />
        </div>
      </section>

      <section
        aria-labelledby="next-steps-heading"
        className="flex flex-col gap-3"
      >
        <h2 id="next-steps-heading" className="text-lg font-semibold">
          What happens next
        </h2>
        <ol className="flex flex-col gap-3">
          {NEXT_STEPS.map((step, index) => (
            <li key={step} className="flex items-start gap-3 text-sm">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary">
                {index + 1}
              </span>
              <span className="pt-0.5 text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href={orderHref} />}
        >
          View your order
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href="/listings" />}
        >
          Continue shopping
        </Button>
      </div>
    </div>
  )
}
