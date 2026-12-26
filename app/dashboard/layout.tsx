import type { Metadata } from "next"
import { cookies } from "next/headers"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { toShellUser } from "@/components/dashboard/shell-user"
import { SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { requireUser } from "@/lib/dal"
import { SIDEBAR_STATE_COOKIE } from "@/lib/navigation"

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Dashboard | Bechedaw.com" },
  robots: { index: false, follow: false },
}

/**
 * Dashboard shell: role-specific sidebar, top bar and the page. The guard
 * here covers the first load; every page repeats it through lib/dal.ts.
 * The sidebar remembers being collapsed in a cookie, read here so the
 * first paint already has the right width.
 *
 * Pages sit in a `main` size container: lay out by its width with
 * `@4xl/main:` and friends rather than `lg:`, since the sidebar takes
 * part of the screen from `lg` up.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, cookieStore] = await Promise.all([requireUser(), cookies()])
  const sidebarOpen = cookieStore.get(SIDEBAR_STATE_COOKIE)?.value !== "false"
  const shellUser = toShellUser(user)

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={sidebarOpen}>
        <a
          href="#dashboard-content"
          className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <DashboardSidebar user={shellUser} />
        <div className="relative flex w-full min-w-0 flex-1 flex-col bg-background">
          <DashboardHeader user={shellUser} />
          <main
            id="dashboard-content"
            tabIndex={-1}
            className="@container/main mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none sm:px-6 lg:px-8"
          >
            {children}
          </main>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  )
}
