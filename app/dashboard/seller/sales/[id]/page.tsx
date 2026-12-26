import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ErrorState } from "@/components/error-state"
import { getOrder } from "@/lib/data/orders"
import { requireApprovedSeller } from "@/lib/dal"
import { orderReference, SELLER_SALES_PATH, type Order } from "@/lib/orders"
import { SELLER_HOME } from "@/lib/seller"

import { SaleDetails } from "../_components/sale-details"

export async function generateMetadata({
  params,
}: PageProps<"/dashboard/seller/sales/[id]">): Promise<Metadata> {
  const { id } = await params
  const order = await getOrder(id).catch(() => null)
  return { title: order ? `Sale ${orderReference(order._id)}` : "Sale" }
}

export default async function SaleDetailsPage({
  params,
}: PageProps<"/dashboard/seller/sales/[id]">) {
  const user = await requireApprovedSeller()
  const { id } = await params

  let order: Order | null
  try {
    order = await getOrder(id)
  } catch (error) {
    console.error("[orders] could not load sale:", error)
    return (
      <ErrorState
        title="We couldn’t load this order"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }
  // Only orders for the seller's own listings belong here; their own
  // purchases live under My purchases.
  if (!order || order.seller?._id !== user.id) notFound()

  return (
    <SaleDetails
      order={order}
      breadcrumbs={[
        { label: "Dashboard", href: SELLER_HOME },
        { label: "My sales", href: SELLER_SALES_PATH },
      ]}
    />
  )
}
