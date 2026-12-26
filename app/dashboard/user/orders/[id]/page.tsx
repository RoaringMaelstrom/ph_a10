import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ErrorState } from "@/components/error-state"
import { BuyerOrderDetails } from "@/components/orders/buyer-order-details"
import { getOrder } from "@/lib/data/orders"
import { requireRole } from "@/lib/dal"
import {
  BUYER_HOME,
  BUYER_ORDERS_PATH,
  orderReference,
  type Order,
} from "@/lib/orders"

export async function generateMetadata({
  params,
}: PageProps<"/dashboard/user/orders/[id]">): Promise<Metadata> {
  const { id } = await params
  const order = await getOrder(id).catch(() => null)
  return { title: order ? `Order ${orderReference(order._id)}` : "Order" }
}

export default async function OrderDetailsPage({
  params,
}: PageProps<"/dashboard/user/orders/[id]">) {
  const user = await requireRole("user")
  const { id } = await params

  let order: Order | null
  try {
    order = await getOrder(id)
  } catch (error) {
    console.error("[orders] could not load order:", error)
    return (
      <ErrorState
        title="We couldn’t load this order"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }
  // Only the buyer's own orders belong on this page.
  if (!order || order.buyerId !== user.id) notFound()

  return (
    <BuyerOrderDetails
      order={order}
      breadcrumbs={[
        { label: "Dashboard", href: BUYER_HOME },
        { label: "My orders", href: BUYER_ORDERS_PATH },
      ]}
    />
  )
}
