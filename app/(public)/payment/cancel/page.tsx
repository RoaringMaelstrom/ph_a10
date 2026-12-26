import type { Metadata } from "next"
import Link from "next/link"
import { CircleCheck, ShoppingCart } from "lucide-react"

import { OrderItem } from "@/components/orders/order-item"
import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"
import { requireUser } from "@/lib/dal"
import { getOrder } from "@/lib/data/orders"
import { checkoutPath, orderPathFor, type Order } from "@/lib/orders"

export const metadata: Metadata = {
  title: "Checkout cancelled",
  robots: { index: false },
}

/**
 * Stripe's cancel URL: `?order_id=` names the unpaid order. Nothing was
 * charged; the order stays pending, so trying again reuses it.
 */
export default async function PaymentCancelPage({
  searchParams,
}: PageProps<"/payment/cancel">) {
  const user = await requireUser()
  const { order_id } = await searchParams
  const orderId = typeof order_id === "string" ? order_id : ""

  // The order only adds detail; the page works without it.
  let order: Order | null = null
  if (orderId) {
    try {
      order = await getOrder(orderId)
    } catch (error) {
      console.error("[payment] could not load cancelled order:", error)
    }
  }

  if (order && order.paymentStatus === "paid") {
    return (
      <main className="flex flex-1 flex-col px-4 py-10 sm:px-6">
        <StatusMessage
          icon={CircleCheck}
          eyebrow="Already paid"
          title="This order is already paid for"
          description="You went back from Stripe, but an earlier payment for this order went through. There’s nothing more to pay."
        >
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href={orderPathFor(user.role, order._id)} />}
          >
            View your order
          </Button>
        </StatusMessage>
      </main>
    )
  }

  const canRetry = order?.status === "pending"

  return (
    <main className="flex flex-1 flex-col px-4 py-10 sm:px-6">
      <StatusMessage
        icon={ShoppingCart}
        className={canRetry && order ? "flex-none pb-8" : undefined}
        eyebrow="Checkout cancelled"
        title="You haven’t been charged"
        description={
          canRetry
            ? "You left Stripe before paying. Your order and delivery details are saved, so you can pick up where you left off."
            : "You left Stripe before paying, so no money was taken."
        }
      >
        {canRetry && order ? (
          <>
            <Button
              size="lg"
              nativeButton={false}
              render={
                <Link
                  href={checkoutPath(order.listing._id, order._id)}
                  prefetch={false}
                />
              }
            >
              Return to checkout
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href={`/listings/${order.listing._id}`} />}
            >
              View the listing
            </Button>
          </>
        ) : (
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/listings" />}
          >
            Browse listings
          </Button>
        )}
      </StatusMessage>

      {canRetry && order && (
        <section
          aria-label="Item in this order"
          className="mx-auto w-full max-w-md rounded-2xl border bg-card p-5 shadow-card"
        >
          <OrderItem
            title={order.listing.title}
            image={order.listing.image}
            price={order.amount}
            sellerName={order.seller?.businessName || order.seller?.name}
            condition={order.listing.condition}
          />
        </section>
      )}
    </main>
  )
}
