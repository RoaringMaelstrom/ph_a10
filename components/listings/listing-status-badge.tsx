import { CircleAlert, CircleCheck, Clock, PackageCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { ListingStatus } from "@/lib/listings"
import { cn } from "@/lib/utils"

const STATUS = {
  pending: {
    label: "In review",
    icon: Clock,
    className: "bg-highlight text-highlight-foreground",
  },
  approved: {
    label: "Live",
    icon: CircleCheck,
    className: "bg-success text-success-foreground",
  },
  active: {
    label: "Live",
    icon: CircleCheck,
    className: "bg-success text-success-foreground",
  },
  rejected: {
    label: "Rejected",
    icon: CircleAlert,
    className: "bg-destructive/10 text-destructive",
  },
  sold: {
    label: "Sold",
    icon: PackageCheck,
    className: "bg-secondary text-secondary-foreground",
  },
} satisfies Record<ListingStatus, object>

export function listingStatusLabel(status: ListingStatus): string {
  return STATUS[status]?.label ?? status
}

/** A seller-facing moderation state: icon + word, never colour alone. */
export function ListingStatusBadge({
  status,
  className,
}: {
  status: ListingStatus
  className?: string
}) {
  const {
    label,
    icon: Icon,
    className: tone,
  } = STATUS[status] ?? STATUS.pending

  return (
    <Badge className={cn(tone, className)}>
      <Icon data-icon="inline-start" aria-hidden="true" />
      {label}
    </Badge>
  )
}
