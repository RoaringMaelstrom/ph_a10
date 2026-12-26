"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { House, Search } from "lucide-react"

import { LogoMark } from "@/components/logo"
import { useUnreadCount } from "@/components/notifications/use-notifications"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { LISTINGS_PATH } from "@/lib/listings"
import {
  activeDashboardHref,
  dashboardNavFor,
  type DashboardNavItem,
} from "@/lib/navigation"
import { badgeCount } from "@/lib/notifications"

import { DashboardUserMenu } from "./dashboard-user-menu"
import type { ShellUser } from "./shell-user"

const MARKETPLACE_LINKS: DashboardNavItem[] = [
  { href: "/", label: "Marketplace home", icon: House },
  { href: LISTINGS_PATH, label: "Browse listings", icon: Search },
]

/**
 * Role-specific dashboard navigation. A column from `lg` up that collapses
 * to icons (toggle, rail or Ctrl/⌘ B); a sheet on smaller screens that
 * closes when a link is followed.
 */
export function DashboardSidebar({ user }: { user: ShellUser }) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const groups = dashboardNavFor(user)
  const activeHref = activeDashboardHref(pathname, groups)
  const unread = useUnreadCount(user.id).data?.count ?? 0

  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false)
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center border-b border-sidebar-border lg:h-16">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Bechedaw.com home"
              render={<Link href="/" onClick={closeOnMobile} />}
              className="group-data-[collapsible=icon]:justify-center hover:bg-transparent active:bg-transparent [&_svg]:size-7"
            >
              <LogoMark />
              <span className="font-heading text-lg font-bold tracking-tight group-data-[collapsible=icon]:hidden">
                Bechedaw<span className="text-primary">.com</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Dashboard">
          {groups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const active = item.href === activeHref
                    const count = item.unreadBadge ? unread : 0
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          isActive={active}
                          tooltip={item.label}
                          render={
                            <Link
                              href={item.href}
                              aria-current={active ? "page" : undefined}
                              onClick={closeOnMobile}
                            />
                          }
                        >
                          <item.icon aria-hidden="true" />
                          <span>
                            {item.label}
                            {count > 0 && (
                              <span className="sr-only">, {count} unread</span>
                            )}
                          </span>
                        </SidebarMenuButton>
                        {count > 0 && (
                          <SidebarMenuBadge
                            aria-hidden="true"
                            className="bg-destructive text-white peer-hover/menu-button:text-white peer-data-active/menu-button:text-white"
                          >
                            {badgeCount(count)}
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          {MARKETPLACE_LINKS.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                size="sm"
                tooltip={item.label}
                render={<Link href={item.href} onClick={closeOnMobile} />}
                className="text-sidebar-foreground/75"
              >
                <item.icon aria-hidden="true" />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <SidebarSeparator className="mx-0" />
        <DashboardUserMenu user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
