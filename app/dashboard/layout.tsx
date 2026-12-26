import type { Metadata } from "next"

import { SignOutButton } from "@/components/auth/sign-out-button"
import { UserAvatar } from "@/components/layout/user-avatar"
import { Logo } from "@/components/logo"
import { NotificationBell } from "@/components/notifications/notification-bell"
import { requireUser } from "@/lib/dal"
import { ROLE_LABEL } from "@/lib/navigation"

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Dashboard | Bechedaw.com" },
  robots: { index: false, follow: false },
}

/**
 * Temporary dashboard shell: the responsive sidebar arrives with the
 * dashboard work in Phase 7. The guard here covers the first load; every
 * page repeats it through lib/dal.ts.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireUser()

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-3">
            <NotificationBell userId={user.id} />
            <div className="hidden items-center gap-3 sm:flex">
              <UserAvatar name={user.name} image={user.image} />
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-medium">{user.name}</span>
                <span className="text-xs text-muted-foreground">
                  {ROLE_LABEL[user.role ?? "user"] ?? "Member"}
                </span>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  )
}
