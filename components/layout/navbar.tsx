"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { Logo } from "@/components/logo"
import { NotificationBell } from "@/components/notifications/notification-bell"
import { Button } from "@/components/ui/button"
import { useSession } from "@/lib/auth-client"
import { isActivePath, MAIN_NAV } from "@/lib/navigation"
import { cn } from "@/lib/utils"

import { MobileNav } from "./mobile-nav"
import { NavSearch, NavSearchFallback } from "./nav-search"
import { UserMenu, type NavUser } from "./user-menu"

/**
 * Site header for public pages. The session is read in the browser, so the
 * public pages themselves stay static and cacheable; the account area shows
 * a placeholder for the moment it takes to load.
 */
export function Navbar() {
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  const user: NavUser | null = session?.user ?? null

  const [scrolled, setScrolled] = React.useState(false)
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md transition-shadow supports-backdrop-filter:bg-background/70",
        scrolled ? "shadow-card" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <MobileNav user={user} sessionPending={isPending} />
        <Logo className="shrink-0" />

        <nav
          aria-label="Main"
          className="ml-4 hidden items-center gap-1 lg:flex"
        >
          {MAIN_NAV.map(({ href, label }) => {
            const active = isActivePath(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  active &&
                    "text-foreground after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-primary"
                )}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto hidden max-w-xs flex-1 md:block xl:max-w-sm">
          <React.Suspense fallback={<NavSearchFallback />}>
            <NavSearch />
          </React.Suspense>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-2">
          {isPending ? (
            <div
              aria-hidden="true"
              className="size-9 animate-pulse rounded-full bg-muted"
            />
          ) : session && user ? (
            <>
              <NotificationBell userId={session.user.id} />
              <UserMenu user={user} />
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                className="hidden sm:inline-flex"
                render={<Link href="/login" />}
                nativeButton={false}
              >
                Log in
              </Button>
              <Button render={<Link href="/register" />} nativeButton={false}>
                Register
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Small screens: search gets its own full-width row. */}
      <div className="px-4 pb-3 md:hidden">
        <React.Suspense fallback={<NavSearchFallback />}>
          <NavSearch id="site-search-mobile" />
        </React.Suspense>
      </div>
    </header>
  )
}
