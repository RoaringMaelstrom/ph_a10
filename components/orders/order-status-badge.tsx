import {
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  PackageCheck,
  RotateCcw,
  Truck,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { TransactionStatus } from "@/lib/admin"
import type { OrderStatus, PaymentStatus } from "@/lib/orders"
import { cn } from "@/lib/utils"

type Tone = { label: string; icon: LucideIcon; className: string }

const ORDER_STATUS: Record<OrderStatus, Tone> = {
  pending: {
    label: "Awaiting payment",
    icon: Clock,
    className: "bg-muted text-muted-foreground",
  },
  confirmed: {
    label: "Confirmed",
    icon: CircleCheck,
    className: "bg-secondary text-secondary-foreground",
  },
  shipped: {
    label: "Shipped",
    icon: Truck,
    className: "bg-highlight text-highlight-foreground",
  },
  delivered: {
    label: "Delivered",
    icon: PackageCheck,
    className: "bg-success text-success-foreground",
  },
  cancelled: {
    label: "Cancelled",
    icon: CircleX,
    className: "bg-destructive/10 text-destructive",
  },
  refunded: {
    label: "Refunded",
    icon: RotateCcw,
    className: "bg-muted text-muted-foreground",
  },
}

const PAYMENT_STATUS: Record<PaymentStatus, Tone> = {
  unpaid: {
    label: "Unpaid",
    icon: CreditCard,
    className: "bg-muted text-muted-foreground",
  },
  paid: {
    label: "Paid",
    icon: CircleCheck,
    className: "bg-success text-success-foreground",
  },
  failed: {
    label: "Payment failed",
    icon: CircleX,
    className: "bg-destructive/10 text-destructive",
  },
  refunded: {
    label: "Refunded",
    icon: RotateCcw,
    className: "bg-muted text-muted-foreground",
  },
}

const TRANSACTION_STATUS: Record<TransactionStatus, Tone> = {
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-muted text-muted-foreground",
  },
  paid: PAYMENT_STATUS.paid,
  failed: { ...PAYMENT_STATUS.failed, label: "Failed" },
  refunded: PAYMENT_STATUS.refunded,
}

function ToneBadge({ tone, className }: { tone: Tone; className?: string }) {
  const Icon = tone.icon
  return (
    <Badge className={cn(tone.className, className)}>
      <Icon data-icon="inline-start" aria-hidden="true" />
      {tone.label}
    </Badge>
  )
}

/** Where an order is: icon + word, never colour alone. */
export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus
  className?: string
}) {
  return (
    <ToneBadge
      tone={ORDER_STATUS[status] ?? ORDER_STATUS.pending}
      className={className}
    />
  )
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus
  className?: string
}) {
  return (
    <ToneBadge
      tone={PAYMENT_STATUS[status] ?? PAYMENT_STATUS.unpaid}
      className={className}
    />
  )
}

/** A payment attempt on the admin transactions page. */
export function TransactionStatusBadge({
  status,
  className,
}: {
  status: TransactionStatus
  className?: string
}) {
  return (
    <ToneBadge
      tone={TRANSACTION_STATUS[status] ?? TRANSACTION_STATUS.pending}
      className={className}
    />
  )
}
