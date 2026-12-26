import Link from "next/link"
import { PackageX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { BUYER_ORDERS_PATH } from "@/lib/orders"

export default function OrderNotFound() {
  return (
    <EmptyState
      icon={PackageX}
      title="Order not found"
      description="This order doesn’t exist, or it was placed from another account."
    >
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={BUYER_ORDERS_PATH} />}
      >
        Back to my orders
      </Button>
    </EmptyState>
  )
}
