import type { Metadata } from "next"
import Link from "next/link"
import {
  Ban,
  Home,
  LayoutDashboard,
  LogIn,
  Mail,
  PauseCircle,
  Search,
  ShieldAlert,
} from "lucide-react"

import { SignOutButton } from "@/components/auth/sign-out-button"
import { Button } from "@/components/ui/button"
import { dashboardPathFor } from "@/lib/auth-redirect"
import { getFreshSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Access denied",
  robots: { index: false, follow: false },
}

/**
 * Where the server-side guards (lib/dal.ts) send users who are signed in
 * but not allowed on a page. `?reason=suspended` is used for banned users,
 * `?reason=seller-suspended` for sellers whose selling an admin paused.
 * (A normal page instead of the experimental `forbidden.js` convention.)
 */
export default async function UnauthorizedPage(
  props: PageProps<"/unauthorized">
) {
  const { reason } = await props.searchParams
  const session = await getFreshSession()
  const suspended = reason === "suspended" && Boolean(session?.user.isBanned)
  const sellingPaused =
    !suspended &&
    reason === "seller-suspended" &&
    session?.user.role === "seller" &&
    Boolean(session.user.isSuspended)

  if (sellingPaused) return <SellingPaused />

  return (
    <main className="flex flex-1 flex-col items-center px-5 py-8">
      <div className="flex max-w-lg flex-1 flex-col items-center justify-center gap-6 py-12 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          {suspended ? (
            <Ban className="size-8" aria-hidden="true" />
          ) : (
            <ShieldAlert className="size-8" aria-hidden="true" />
          )}
        </span>

        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold tracking-wide text-destructive uppercase">
            {suspended ? "Account suspended" : "403 · Access denied"}
          </p>
          <h1 className="text-3xl font-bold text-balance sm:text-4xl">
            {suspended
              ? "Your account has been suspended"
              : "You don't have access to this page"}
          </h1>
          <p className="text-muted-foreground">
            {suspended
              ? "You can't use Bechedaw while your account is suspended. If you think this is a mistake, contact our support team."
              : session
                ? "This area belongs to a different kind of account. Head back to your own dashboard."
                : "Log in with an account that has access to continue."}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {suspended ? (
            <SignOutButton variant="default" size="lg" />
          ) : session ? (
            <Button
              size="lg"
              render={<Link href={dashboardPathFor(session.user.role)} />}
              nativeButton={false}
            >
              <LayoutDashboard data-icon="inline-start" />
              Go to my dashboard
            </Button>
          ) : (
            <Button
              size="lg"
              render={<Link href="/login" />}
              nativeButton={false}
            >
              <LogIn data-icon="inline-start" />
              Log in
            </Button>
          )}
          <Button
            size="lg"
            variant="outline"
            render={<Link href="/" />}
            nativeButton={false}
          >
            <Home data-icon="inline-start" />
            Back to home
          </Button>
        </div>
      </div>
    </main>
  )
}

/** An approved seller whose seller tools an admin paused. */
function SellingPaused() {
  return (
    <main className="flex flex-1 flex-col items-center px-5 py-8">
      <div className="flex max-w-lg flex-1 flex-col items-center justify-center gap-6 py-12 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-highlight text-highlight-foreground">
          <PauseCircle className="size-8" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            Selling paused
          </p>
          <h1 className="text-3xl font-bold text-balance sm:text-4xl">
            Your selling is paused
          </h1>
          <p className="text-muted-foreground">
            Our team has paused your seller tools, so your listings are hidden
            from the marketplace for now. We’ve emailed you the reason. You can
            still browse and buy as usual.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Button
            size="lg"
            render={<Link href="/listings" />}
            nativeButton={false}
          >
            <Search data-icon="inline-start" />
            Browse listings
          </Button>
          <Button
            size="lg"
            variant="outline"
            render={<Link href="/contact" />}
            nativeButton={false}
          >
            <Mail data-icon="inline-start" />
            Contact support
          </Button>
        </div>
      </div>
    </main>
  )
}
