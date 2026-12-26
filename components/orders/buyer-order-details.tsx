import Link from "next/link"
import {
  CircleX,
  CreditCard,
  PackageOpen,
  RotateCcw,
  Star,
  Truck,
} from "lucide-react"

import type { Crumb } from "@/components/breadcrumbs"
import { OrderActions } from "@/components/orders/order-actions"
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
import { ReceiptButton } from "@/components/orders/receipt-button"
import { ShippingAddressView } from "@/components/orders/shipping-address-view"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import { canPay, hasReceipt, sellerDisplayName, type Order } from "@/lib/orders"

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
  const seller = sellerDisplayName(order)
  const step = nextStep(order)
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
                The seller has since removed this listing. Your order and its
                details are kept.
              </p>
            )}
          </DetailCard>

          <DetailCard id="timeline-heading" title="Order progress">
            <OrderTimeline order={order} />
          </DetailCard>

          {order.review && (
            <DetailCard id="review-heading" title="Your review">
              <ReviewDetails review={order.review} />
            </DetailCard>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <DetailCard id="payment-heading" title="Payment">
            <PaymentDetails order={order} />
          </DetailCard>

          <DetailCard id="seller-heading" title="Seller">
            <PersonSummary
              person={order.seller}
              name={seller}
              secondary={order.seller?.businessName && order.seller.name}
              closedText="This seller’s account has been closed."
            />
          </DetailCard>

          <DetailCard id="delivery-heading" title="Delivery address">
            <ShippingAddressView address={order.shippingAddress} />
          </DetailCard>
        </div>
      </div>
    </div>
  )
}
