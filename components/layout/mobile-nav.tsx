"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Loader2, LogOut, Menu } from "lucide-react"

import { useSignOut } from "@/components/auth/use-sign-out"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  accountMenuFor,
  isActivePath,
  MAIN_NAV,
  ROLE_LABEL,
} from "@/lib/navigation"
import { cn } from "@/lib/utils"

import { UserAvatar } from "./user-avatar"
import type { NavUser } from "./user-menu"

/** Hamburger menu for small screens: site links, then account or auth. */
export function MobileNav({
  user,
  sessionPending,
}: {
  user: NavUser | null
  sessionPending: boolean
}) {
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const { signOut, pending } = useSignOut()
  const close = () => setOpen(false)

  // Close on navigation (e.g. browser back while open).
  const [lastPath, setLastPath] = React.useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            className="lg:hidden"
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>

      <SheetContent side="left" className="w-[85%] max-w-sm gap-0 p-0">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle render={<div />}>
            <Logo />
          </SheetTitle>
          <SheetDescription className="sr-only">
            Site navigation and account links
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5">
          <nav aria-label="Main" className="flex flex-col gap-1">
            {MAIN_NAV.map(({ href, label }) => {
              const active = isActivePath(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-base font-medium transition-colors hover:bg-muted",
                    active && "bg-secondary text-secondary-foreground"
                  )}
                >
                  {label}
                </Link>
              )
            })}
          </nav>

          {user && (
            <div className="flex flex-col gap-1 border-t pt-5">
              <div className="flex items-center gap-3 px-3 pb-3">
                <UserAvatar name={user.name} image={user.image} size="lg" />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold">{user.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {ROLE_LABEL[user.role ?? "user"] ?? "Member"}
                  </span>
                </div>
              </div>
              {accountMenuFor(user).map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium transition-colors hover:bg-muted"
                >
                  <Icon
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="border-t p-4">
          {user ? (
            <Button
              variant="outline"
              className="w-full"
              onClick={async () => {
                await signOut()
                close()
              }}
              disabled={pending}
            >
              {pending ? (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              ) : (
                <LogOut data-icon="inline-start" />
              )}
              Log out
            </Button>
          ) : sessionPending ? (
            <div className="h-9" aria-hidden="true" />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                render={<Link href="/login" onClick={close} />}
                nativeButton={false}
              >
                Log in
              </Button>
              <Button
                render={<Link href="/register" onClick={close} />}
                nativeButton={false}
              >
                Register
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
