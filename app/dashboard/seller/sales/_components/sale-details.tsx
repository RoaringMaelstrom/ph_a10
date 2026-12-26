import {
  CircleX,
  Clock,
  PackageCheck,
  PackageOpen,
  RotateCcw,
  Truck,
} from "lucide-react"

import type { Crumb } from "@/components/breadcrumbs"
import {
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
import { SaleActions } from "@/components/orders/sale-actions"
import { ShippingAddressView } from "@/components/orders/shipping-address-view"
import { formatDate, formatPrice } from "@/lib/format"
import { buyerDisplayName, canShip, type Order } from "@/lib/orders"

/** What the seller should do, or is waiting for, at this point. */
function nextStep(order: Order): NextStep | null {
  const buyer = buyerDisplayName(order) ?? order.shippingAddress.fullName

  if (canShip(order)) {
    const paidAt = order.paidAt ?? order.payment?.createdAt
    return {
      icon: PackageOpen,
      title: "Ship this order",
      description: `${buyer} paid ${formatPrice(order.payment?.amount ?? order.amount)}${paidAt ? ` on ${formatDate(paidAt)}` : ""}. Pack the item, send it to the address below and mark it as shipped.`,
      actions: <SaleActions order={order} size="lg" />,
    }
  }

  switch (order.status) {
    case "pending":
      return {
        icon: Clock,
        tone: "muted",
        title: "Waiting for payment",
        description:
          "Don’t send anything yet. We’ll tell you as soon as the buyer pays.",
      }
    case "shipped":
      return {
        icon: Truck,
        title: `Waiting for ${buyer} to confirm delivery`,
        description:
          "They’ll confirm once it arrives. Handed it over in person? You can mark it as delivered yourself.",
        actions: <SaleActions order={order} size="lg" showDeliver />,
      }
    case "delivered":
      return order.review
        ? null
        : {
            icon: PackageCheck,
            tone: "muted",
            title: "Order complete",
            description: `${buyer} has the item. We’ll let you know when they review you.`,
          }
    case "refunded":
      return {
        icon: RotateCcw,
        tone: "muted",
        title: "This order was refunded",
        description: `An admin refunded ${buyer}, and your listing is back on sale. Don’t send the item.`,
      }
    case "cancelled":
      return {
        icon: CircleX,
        tone: "destructive",
        title: "This order was cancelled",
        description: "Don’t send the item. Your listing is back on sale.",
      }
    default:
      return null
  }
}

/**
 * One sale as the seller sees it: what to do next, the item, progress, the
 * payment, who bought it and where to send it, and their review.
 */
export function SaleDetails({
  order,
  breadcrumbs,
}: {
  order: Order
  breadcrumbs: Crumb[]
}) {
  const step = nextStep(order)
  const listingHref = order.listing.isDeleted
    ? undefined
    : `/listings/${order.listing._id}`

  return (
    <div className="flex flex-col gap-6">
      <OrderDetailsHeader order={order} breadcrumbs={breadcrumbs} />

      {step && <NextStepPanel step={step} />}

      <div className="grid gap-6 @4xl/main:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <DetailCard id="item-heading" title="Item">
            <OrderItem
              title={order.listing.title}
              image={order.listing.image}
              price={order.amount}
              condition={order.listing.condition}
              href={listingHref}
            />
            {order.listing.isDeleted && (
              <p className="text-sm text-muted-foreground">
                You’ve since deleted this listing. The order keeps its details.
              </p>
            )}
          </DetailCard>

          <DetailCard id="timeline-heading" title="Order progress">
            <OrderTimeline order={order} perspective="seller" />
          </DetailCard>

          {order.review && (
            <DetailCard id="review-heading" title="Buyer’s review">
              <ReviewDetails review={order.review} />
            </DetailCard>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <DetailCard id="payment-heading" title="Payment">
            <PaymentDetails order={order} showRefund />
          </DetailCard>

          <DetailCard id="buyer-heading" title="Buyer">
            <PersonSummary
              person={order.buyer}
              closedText="This buyer’s account has been closed. You can still use the delivery details."
            />
          </DetailCard>

          <DetailCard id="delivery-heading" title="Ship to">
            <ShippingAddressView address={order.shippingAddress} />
          </DetailCard>
        </div>
      </div>
    </div>
  )
}
