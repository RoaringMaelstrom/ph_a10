"use client"

import Link from "next/link"
import {
  Bell,
  ChevronsUpDown,
  House,
  Loader2,
  LogOut,
  Settings,
} from "lucide-react"

import { useSignOut } from "@/components/auth/use-sign-out"
import { UserAvatar } from "@/components/layout/user-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { ROLE_LABEL } from "@/lib/navigation"
import { NOTIFICATIONS_PATH } from "@/lib/notifications"
import { profilePathFor } from "@/lib/profile"

import type { ShellUser } from "./shell-user"

/** "Seller · pending", "Seller · paused", "Admin", … */
function roleLine(user: ShellUser): string {
  const role = ROLE_LABEL[user.role] ?? "Member"
  if (user.role !== "seller") return role
  if (user.sellerStatus === "approved")
    return user.isSuspended ? `${role} · paused` : role
  return user.sellerStatus === "rejected"
    ? `${role} · not approved`
    : `${role} · pending`
}

/** Profile section at the foot of the sidebar: who is signed in, and Log out. */
export function DashboardUserMenu({ user }: { user: ShellUser }) {
  const { isMobile, setOpenMobile } = useSidebar()
  const { signOut, pending } = useSignOut()
  const role = roleLine(user)

  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false)
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Account: ${user.name}, ${role}`}
            render={
              <SidebarMenuButton
                size="lg"
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              />
            }
          >
            <UserAvatar name={user.name} image={user.image} />
            <span className="grid min-w-0 flex-1 text-left leading-tight">
              <span className="truncate font-semibold">{user.name}</span>
              <span className="truncate text-xs text-sidebar-foreground/70">
                {role}
              </span>
            </span>
            <ChevronsUpDown
              className="ml-auto text-sidebar-foreground/60"
              aria-hidden="true"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side={isMobile ? "top" : "right"}
            align="end"
            sideOffset={8}
            className="w-64"
          >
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
                </span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                render={<Link href={NOTIFICATIONS_PATH} />}
                onClick={closeOnMobile}
                className="py-1.5"
              >
                <Bell aria-hidden="true" />
                Notifications
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href={profilePathFor(user.role)} />}
                onClick={closeOnMobile}
                className="py-1.5"
              >
                <Settings aria-hidden="true" />
                Profile settings
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href="/" />}
                onClick={closeOnMobile}
                className="py-1.5"
              >
                <House aria-hidden="true" />
                Back to the marketplace
              </DropdownMenuItem>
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
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
