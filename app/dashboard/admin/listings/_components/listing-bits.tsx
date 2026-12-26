import Link from "next/link"
import {
  Ban,
  CircleCheck,
  ExternalLink,
  Sparkles,
  Trash2,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { adminUserPath, type AdminListing } from "@/lib/admin"
import { cn } from "@/lib/utils"

import type { ListingAction } from "./use-listing-moderation"

export const LISTING_ACTION: Record<
  ListingAction,
  { label: string; icon: LucideIcon; destructive?: boolean }
> = {
  approve: { label: "Approve", icon: CircleCheck },
  reject: { label: "Reject", icon: XCircle, destructive: true },
  feature: { label: "Feature", icon: Sparkles },
  unfeature: { label: "Unfeature", icon: Ban },
  remove: { label: "Remove", icon: Trash2, destructive: true },
}

export function FeaturedBadge({ className }: { className?: string }) {
  return (
    <Badge variant="outline" className={className}>
      <Sparkles data-icon="inline-start" aria-hidden="true" />
      Featured
    </Badge>
  )
}

/** Seller name (to their admin page) and email. */
export function ListingSeller({
  listing,
  className,
}: {
  listing: AdminListing
  className?: string
}) {
  if (!listing.seller) {
    return (
      <span className={cn("text-muted-foreground", className)}>
        Deleted account
      </span>
    )
  }
  return (
    <span className={cn("flex min-w-0 flex-col", className)}>
      <Link
        href={adminUserPath(listing.seller._id)}
        className="truncate underline-offset-4 hover:underline"
      >
        {listing.seller.businessName ?? listing.seller.name}
      </Link>
      <span className="truncate text-xs text-muted-foreground">
        {listing.seller.email}
      </span>
    </span>
  )
}

/** Opens the public listing page in a new tab. */
export function PublicLink({ id, title }: { id: string; title: string }) {
  return (
    <a
      href={`/listings/${id}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
    >
      View public page
      <ExternalLink className="size-3.5" aria-hidden="true" />
      <span className="sr-only">for “{title}” (opens in a new tab)</span>
    </a>
  )
}
