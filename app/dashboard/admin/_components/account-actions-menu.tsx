"use client"

import Link from "next/link"
import {
  Ban,
  Eye,
  Loader2,
  MoreHorizontal,
  Package,
  PauseCircle,
  PlayCircle,
  Store,
  UserCheck,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { adminUserPath, sellerListingsHref, type AdminUser } from "@/lib/admin"

import type { AccountAction } from "./use-account-moderation"

export const ACCOUNT_ACTION: Record<
  AccountAction,
  { label: string; icon: LucideIcon; destructive?: boolean }
> = {
  promote: { label: "Make seller", icon: Store },
  reinstate: { label: "Reinstate seller", icon: PlayCircle },
  suspend: { label: "Pause selling", icon: PauseCircle, destructive: true },
  unban: { label: "Unban account", icon: UserCheck },
  ban: { label: "Ban account", icon: Ban, destructive: true },
}

/**
 * "…" menu of an account row: links to the details page (and the seller's
 * listings), then the moderation actions that apply right now.
 */
export function AccountActionsMenu({
  user,
  actions,
  onAction,
  pending = false,
  showListings = false,
}: {
  user: Pick<AdminUser, "_id" | "name">
  actions: AccountAction[]
  onAction: (action: AccountAction) => void
  pending?: boolean
  showListings?: boolean
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" />}
        aria-label={`Actions for ${user.name}`}
        disabled={pending}
      >
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <MoreHorizontal aria-hidden="true" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href={adminUserPath(user._id)} />}>
            <Eye aria-hidden="true" />
            View details
          </DropdownMenuItem>
          {showListings && (
            <DropdownMenuItem
              render={<Link href={sellerListingsHref(user._id)} />}
            >
              <Package aria-hidden="true" />
              View listings
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        {actions.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {actions.map((action) => {
                const {
                  label,
                  icon: Icon,
                  destructive,
                } = ACCOUNT_ACTION[action]
                return (
                  <DropdownMenuItem
                    key={action}
                    variant={destructive ? "destructive" : "default"}
                    onClick={() => onAction(action)}
                  >
                    <Icon aria-hidden="true" />
                    {label}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
