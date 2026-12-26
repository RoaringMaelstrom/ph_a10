import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ErrorState } from "@/components/error-state"
import { BuyerOrderDetails } from "@/components/orders/buyer-order-details"
import { getOrder } from "@/lib/data/orders"
import { requireRole } from "@/lib/dal"
import { orderReference, type Order } from "@/lib/orders"

import { purchasesTrail } from "../_components/purchases-trail"

export async function generateMetadata({
  params,
}: PageProps<"/dashboard/seller/purchases/[id]">): Promise<Metadata> {
  const { id } = await params
  const order = await getOrder(id).catch(() => null)
  return { title: order ? `Order ${orderReference(order._id)}` : "Order" }
}

export default async function PurchaseDetailsPage({
  params,
}: PageProps<"/dashboard/seller/purchases/[id]">) {
  const user = await requireRole("seller")
  const { id } = await params

  let order: Order | null
  try {
    order = await getOrder(id)
  } catch (error) {
    console.error("[orders] could not load purchase:", error)
    return (
      <ErrorState
        title="We couldn’t load this order"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }
  // Only what the seller bought; their sales open under My sales.
  if (!order || order.buyerId !== user.id) notFound()

  return (
    <BuyerOrderDetails order={order} breadcrumbs={purchasesTrail(user, true)} />
  )
}
