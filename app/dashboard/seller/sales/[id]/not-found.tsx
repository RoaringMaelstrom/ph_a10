import Link from "next/link"
import { PackageX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { SELLER_SALES_PATH } from "@/lib/orders"

export default function SaleNotFound() {
  return (
    <EmptyState
      icon={PackageX}
      title="Order not found"
      description="This order doesn’t exist, or it isn’t for one of your listings."
    >
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={SELLER_SALES_PATH} />}
      >
        Back to my sales
      </Button>
    </EmptyState>
  )
}
