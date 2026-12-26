import Link from "next/link"
import { Search } from "lucide-react"

import { UserMenu } from "@/components/layout/user-menu"
import { LogoMark } from "@/components/logo"
import { NotificationBell } from "@/components/notifications/notification-bell"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { LISTINGS_PATH } from "@/lib/listings"

import { workspaceLabel, type ShellUser } from "./shell-user"

/**
 * Top bar of every dashboard page: the sidebar toggle, the dashboard's name,
 * and notifications. Below `lg` the sidebar is a sheet, so the account menu
 * lives up here too.
 */
export function DashboardHeader({ user }: { user: ShellUser }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur supports-backdrop-filter:bg-background/75 sm:px-6 lg:h-16">
      <SidebarTrigger
        aria-label="Toggle sidebar"
        title="Toggle sidebar (Ctrl+B)"
        className="-ml-1.5"
      />
      <Separator orientation="vertical" className="mx-1 h-5 self-center" />
      <Link
        href="/"
        aria-label="Bechedaw.com home"
        className="shrink-0 lg:hidden"
      >
        <LogoMark className="size-7" />
      </Link>
      <span className="truncate text-sm font-semibold">
        {workspaceLabel(user)}
      </span>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="hidden sm:inline-flex"
          render={<Link href={LISTINGS_PATH} />}
          nativeButton={false}
        >
          <Search data-icon="inline-start" />
          Browse listings
        </Button>
        <NotificationBell userId={user.id} />
        <div className="lg:hidden">
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  )
}
