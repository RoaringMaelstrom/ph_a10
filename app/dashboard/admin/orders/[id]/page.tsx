import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ErrorState } from "@/components/error-state"
import { ADMIN_HOME, ADMIN_ORDERS_PATH, type AdminOrder } from "@/lib/admin"
import { getAdminOrder } from "@/lib/data/admin"
import { requireRole } from "@/lib/dal"
import { orderReference } from "@/lib/orders"

import { AdminOrderDetails } from "./_components/admin-order-details"

export async function generateMetadata({
  params,
}: PageProps<"/dashboard/admin/orders/[id]">): Promise<Metadata> {
  const { id } = await params
  const order = await getAdminOrder(id).catch(() => null)
  return { title: order ? `Order ${orderReference(order._id)}` : "Order" }
}

export default async function AdminOrderDetailsPage({
  params,
}: PageProps<"/dashboard/admin/orders/[id]">) {
  await requireRole("admin")
  const { id } = await params

  let order: AdminOrder | null
  try {
    order = await getAdminOrder(id)
  } catch (error) {
    console.error("[admin] could not load order:", error)
    return (
      <ErrorState
        title="We couldn’t load this order"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }
  if (!order) notFound()

  return (
    <AdminOrderDetails
      order={order}
      breadcrumbs={[
        { label: "Admin dashboard", href: ADMIN_HOME },
        { label: "Orders", href: ADMIN_ORDERS_PATH },
      ]}
    />
  )
}
