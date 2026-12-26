import Link from "next/link"
import {
  CircleX,
  Clock,
  PackageCheck,
  PackageOpen,
  RotateCcw,
  Truck,
  UserRound,
} from "lucide-react"

import type { Crumb } from "@/components/breadcrumbs"
import {
  Detail,
  DetailCard,
  NextStepPanel,
  OrderDetailsHeader,
  PaymentDetails,
  PersonSummary,
  ReviewDetails,
  type NextStep,
} from "@/components/orders/order-detail-parts"
import { OrderItem } from "@/components/orders/order-item"
import { OrderTimeline } from "@/components/orders/order-timeline"
import { ReceiptButton } from "@/components/orders/receipt-button"
import { ShippingAddressView } from "@/components/orders/shipping-address-view"
import { adminUserPath, type AdminOrder } from "@/lib/admin"
import { formatDate, formatDateTime } from "@/lib/format"
import { canRefund, hasReceipt, sellerDisplayName } from "@/lib/orders"

import { RefundButton } from "./refund-button"

/** Where the order stands, and the refund when it's still possible. */
function statusStep(order: AdminOrder): NextStep | null {
  const refund = canRefund(order) ? <RefundButton order={order} /> : null
  const paidAt = order.paidAt ?? order.payment?.createdAt

  switch (order.status) {
    case "pending":
      return order.paymentStatus === "failed"
        ? {
            icon: CircleX,
            tone: "destructive",
            title: "The payment failed",
            description:
              "Nothing was charged. The buyer can try again or cancel from their orders.",
          }
        : {
            icon: Clock,
            tone: "muted",
            title: "Waiting for the buyer to pay",
            description:
              "Nothing has been charged yet, and the listing is still on sale.",
          }
    case "confirmed":
      return {
        icon: PackageOpen,
        title: "Waiting for the seller to ship",
        description: `Paid${paidAt ? ` on ${formatDate(paidAt)}` : ""}. If the seller can’t send the item, refund the buyer.`,
        actions: refund,
      }
    case "shipped":
      return {
        icon: Truck,
        title: "On its way to the buyer",
        description: `Shipped${order.shippedAt ? ` on ${formatDate(order.shippedAt)}` : ""}. If it never arrives, refund the buyer.`,
        actions: refund,
      }
    case "delivered":
      return {
        icon: PackageCheck,
        tone: "muted",
        title: "Completed",
        description: `Delivered${order.deliveredAt ? ` on ${formatDate(order.deliveredAt)}` : ""}. Delivered orders can’t be refunded here.`,
      }
    case "cancelled":
      return {
        icon: CircleX,
        tone: "destructive",
        title: "Cancelled",
        description:
          order.paymentStatus === "paid" || order.paymentStatus === "refunded"
            ? "Cancelled after payment; the payment is being refunded."
            : "Cancelled before any payment was taken.",
      }
    case "refunded":
      return {
        icon: RotateCcw,
        tone: "muted",
        title: "Refunded",
        description: `The buyer got their money back${order.refundedAt ? ` on ${formatDate(order.refundedAt)}` : ""} and the listing went back on sale.`,
      }
    default:
      return null
  }
}

function AccountLink({ id, label }: { id: string; label: string }) {
  return (
    <Link
      href={adminUserPath(id)}
      className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
    >
      <UserRound className="size-4" aria-hidden="true" />
      {label}
    </Link>
  )
}

function Email({ email }: { email?: string | null }) {
  return email ? (
    <a
      href={`mailto:${email}`}
      className="truncate text-sm underline-offset-4 hover:underline"
    >
      {email}
    </a>
  ) : null
}

/**
 * Any order as an admin sees it: status and refund, item, timeline,
 * payment, both people (with links to their accounts) and the address.
 */
export function AdminOrderDetails({
  order,
  breadcrumbs,
}: {
  order: AdminOrder
  breadcrumbs: Crumb[]
}) {
  const step = statusStep(order)
  const seller = sellerDisplayName(order)
  const listingHref = order.listing.isDeleted
    ? undefined
    : `/listings/${order.listing._id}`

  return (
    <div className="flex flex-col gap-6">
      <OrderDetailsHeader
        order={order}
        breadcrumbs={breadcrumbs}
        actions={hasReceipt(order) && <ReceiptButton order={order} />}
      />

      {step && <NextStepPanel step={step} />}

      <div className="grid gap-6 @4xl/main:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <DetailCard id="item-heading" title="Item">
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
                The seller has since deleted this listing. The order keeps its
                details.
              </p>
            )}
          </DetailCard>

          <DetailCard id="timeline-heading" title="Order progress">
            <OrderTimeline order={order} perspective="admin" />
          </DetailCard>

          {order.status === "refunded" && (
            <DetailCard id="refund-heading" title="Refund">
              <dl className="flex flex-col gap-3 text-sm">
                <Detail label="Refunded on">
                  {formatDateTime(order.refundedAt ?? order.updatedAt)}
                </Detail>
                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">Reason</dt>
                  <dd className="text-pretty break-words whitespace-pre-line">
                    {order.refundReason || "No reason was recorded."}
                  </dd>
                </div>
              </dl>
            </DetailCard>
          )}

          {order.review && (
            <DetailCard id="review-heading" title="Buyer’s review">
              <ReviewDetails review={order.review} />
            </DetailCard>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <DetailCard id="payment-heading" title="Payment">
            <PaymentDetails order={order} />
          </DetailCard>

          <DetailCard id="buyer-heading" title="Buyer">
            <PersonSummary
              person={order.buyer}
              secondary={<Email email={order.buyer?.email} />}
              closedText="This buyer’s account has been deleted."
            >
              {order.buyer && (
                <AccountLink id={order.buyer._id} label="View account" />
              )}
            </PersonSummary>
          </DetailCard>

          <DetailCard id="seller-heading" title="Seller">
            <PersonSummary
              person={order.seller}
              name={seller}
              secondary={
                order.seller?.email ? (
                  <Email email={order.seller.email} />
                ) : (
                  order.seller?.businessName && order.seller.name
                )
              }
              closedText="This seller’s account has been deleted."
            >
              {order.seller && (
                <AccountLink id={order.seller._id} label="View account" />
              )}
            </PersonSummary>
          </DetailCard>

          <DetailCard id="delivery-heading" title="Delivery address">
            <ShippingAddressView address={order.shippingAddress} />
          </DetailCard>
        </div>
      </div>
    </div>
  )
}
