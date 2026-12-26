import Link from "next/link"
import { PackageX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { ADMIN_ORDERS_PATH } from "@/lib/admin"

export default function AdminOrderNotFound() {
  return (
    <EmptyState
      icon={PackageX}
      title="Order not found"
      description="No order has this ID. Search the orders list by its reference, buyer or seller instead."
    >
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={ADMIN_ORDERS_PATH} />}
      >
        Back to orders
      </Button>
    </EmptyState>
  )
}
