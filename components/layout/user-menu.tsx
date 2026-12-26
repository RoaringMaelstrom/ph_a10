"use client"

import Link from "next/link"
import { ChevronDown, Loader2, LogOut } from "lucide-react"

import { useSignOut } from "@/components/auth/use-sign-out"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { accountMenuFor, ROLE_LABEL } from "@/lib/navigation"

import { UserAvatar } from "./user-avatar"

export type NavUser = {
  name: string
  email: string
  image?: string | null
  role?: string | null
  sellerStatus?: string | null
}

/** Profile photo + dropdown with the role's account links and Log out. */
export function UserMenu({ user }: { user: NavUser }) {
  const { signOut, pending } = useSignOut()
  const items = accountMenuFor(user)
  const pendingSeller =
    user.role === "seller" && user.sellerStatus !== "approved"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted"
      >
        <UserAvatar name={user.name} image={user.image} />
        <ChevronDown
          className="size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-3 px-2 py-2 text-foreground">
            <UserAvatar name={user.name} image={user.image} size="lg" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold">
                {user.name}
              </span>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </span>
              <span className="mt-1 w-fit rounded-full bg-secondary px-2 py-0.5 text-[0.7rem] font-semibold text-secondary-foreground">
                {ROLE_LABEL[user.role ?? "user"] ?? "Member"}
                {pendingSeller &&
                  (user.sellerStatus === "rejected"
                    ? " · not approved"
                    : " · pending")}
              </span>
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          {items.map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem
              key={href}
              render={<Link href={href} />}
              className="py-1.5"
            >
              <Icon aria-hidden="true" />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            onClick={signOut}
            disabled={pending}
            closeOnClick={false}
            className="py-1.5"
          >
            {pending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            Log out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
