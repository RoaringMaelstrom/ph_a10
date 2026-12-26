import { Ban, CircleCheck, Clock, PauseCircle, Store, User } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { AdminUser } from "@/lib/admin"
import { cn } from "@/lib/utils"

/** Buyer or seller, with the seller's approval state when not approved. */
export function RoleBadge({
  user,
  className,
}: {
  user: Pick<AdminUser, "role" | "sellerStatus">
  className?: string
}) {
  if (user.role !== "seller") {
    return (
      <Badge variant="outline" className={className}>
        <User data-icon="inline-start" aria-hidden="true" />
        Buyer
      </Badge>
    )
  }

  const suffix =
    user.sellerStatus === "pending"
      ? " · pending"
      : user.sellerStatus === "rejected"
        ? " · not approved"
        : ""

  return (
    <Badge variant="secondary" className={className}>
      <Store data-icon="inline-start" aria-hidden="true" />
      Seller{suffix}
    </Badge>
  )
}

/** Whether the account can be used: icon + word, never colour alone. */
export function AccountStatusBadge({
  user,
  className,
}: {
  user: Pick<AdminUser, "isBanned" | "isSuspended" | "role">
  className?: string
}) {
  if (user.isBanned) {
    return (
      <Badge variant="destructive" className={className}>
        <Ban data-icon="inline-start" aria-hidden="true" />
        Banned
      </Badge>
    )
  }
  if (user.role === "seller" && user.isSuspended) {
    return (
      <Badge
        className={cn("bg-highlight text-highlight-foreground", className)}
      >
        <PauseCircle data-icon="inline-start" aria-hidden="true" />
        Selling paused
      </Badge>
    )
  }
  return (
    <Badge className={cn("bg-success text-success-foreground", className)}>
      <CircleCheck data-icon="inline-start" aria-hidden="true" />
      Active
    </Badge>
  )
}

/** Shown on rows whose application waits for a decision. */
export function AwaitingReviewBadge({ className }: { className?: string }) {
  return (
    <Badge className={cn("bg-highlight text-highlight-foreground", className)}>
      <Clock data-icon="inline-start" aria-hidden="true" />
      Awaiting review
    </Badge>
  )
}
