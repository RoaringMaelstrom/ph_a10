import Link from "next/link"
import { Store } from "lucide-react"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { ProfileForm } from "@/components/profile/profile-form"
import { ProfileSummary } from "@/components/profile/profile-summary"
import { Skeleton } from "@/components/ui/skeleton"
import type { SessionUser } from "@/lib/auth"
import { canEditBusiness, toUserProfile } from "@/lib/profile"
import { BECOME_SELLER_PATH } from "@/lib/seller-application"

/** Shop details wait for an approved application. */
function BusinessPendingNote() {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-dashed p-5 sm:flex-row sm:items-start sm:gap-4 sm:p-6">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
        <Store className="size-5" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">Your shop</h2>
        <p className="text-sm text-muted-foreground">
          You can edit your shop name and description here once your seller
          application is approved. Until then, they’re part of{" "}
          <Link
            href={BECOME_SELLER_PATH}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            your application
          </Link>
          .
        </p>
      </div>
    </section>
  )
}

/**
 * Profile settings for every role: the saved profile on the left, the form
 * on the right (stacked on small screens). The user comes from the database
 * session, so it reflects the last save.
 */
export function ProfilePage({
  user,
  dashboardHref,
}: {
  user: SessionUser
  dashboardHref: string
}) {
  const profile = toUserProfile(user)
  const business = canEditBusiness(user)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: dashboardHref },
            { label: "Profile settings" },
          ]}
        />
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">Profile settings</h1>
          <p className="max-w-2xl text-muted-foreground">
            {business
              ? "Your personal details and your shop. Changes apply as soon as you save."
              : "Your personal details. Changes apply as soon as you save."}
          </p>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-20">
          <ProfileSummary user={user} profile={profile} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <ProfileForm profile={profile} business={business} />
          {user.role === "seller" && !business && <BusinessPendingNote />}
        </div>
      </div>
    </div>
  )
}

export function ProfilePageSkeleton({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <div
        className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)]"
        aria-hidden="true"
      >
        <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-6 shadow-card">
          <Skeleton className="size-24 rounded-full" />
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card sm:p-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full max-w-sm" />
          <div className="flex items-center gap-4">
            <Skeleton className="size-24 rounded-full" />
            <Skeleton className="h-8 w-32" />
          </div>
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex flex-col gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-full max-w-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
