import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { SessionUser } from "@/lib/auth"
import { formatDate } from "@/lib/format"
import { initials, ROLE_LABEL } from "@/lib/navigation"
import type { UserProfile } from "@/lib/profile"
import { SELLER_SUSPENDED_PATH } from "@/lib/seller"
import { BECOME_SELLER_PATH } from "@/lib/seller-application"

type Status = {
  label: string
  variant: "secondary" | "outline" | "destructive"
  link?: { href: string; label: string }
}

/** The seller's standing, with where to go about it; null for other roles. */
function sellerStatus(user: SessionUser): Status | null {
  if (user.role !== "seller") return null
  if (user.sellerStatus === "approved") {
    return user.isSuspended
      ? {
          label: "Selling paused",
          variant: "destructive",
          link: { href: SELLER_SUSPENDED_PATH, label: "Why is it paused?" },
        }
      : { label: "Approved", variant: "secondary" }
  }
  return user.sellerStatus === "rejected"
    ? {
        label: "Application not approved",
        variant: "destructive",
        link: { href: BECOME_SELLER_PATH, label: "See your application" },
      }
    : {
        label: "Application in review",
        variant: "outline",
        link: { href: BECOME_SELLER_PATH, label: "See your application" },
      }
}

/** Saved profile at a glance: photo, name, role and member-since date. */
export function ProfileSummary({
  user,
  profile,
}: {
  user: SessionUser
  profile: UserProfile
}) {
  const status = sellerStatus(user)

  return (
    <section
      aria-label="Your profile"
      className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-6 text-center shadow-card"
    >
      <Avatar className="size-24">
        {profile.image && <AvatarImage src={profile.image} alt="" />}
        <AvatarFallback className="bg-secondary text-2xl font-semibold text-secondary-foreground">
          {initials(profile.name)}
        </AvatarFallback>
      </Avatar>

      <div className="flex w-full min-w-0 flex-col gap-1">
        <p className="text-lg font-semibold break-words">{profile.name}</p>
        {profile.businessName && (
          <p className="text-sm font-medium break-words text-primary">
            {profile.businessName}
          </p>
        )}
        <p className="text-sm break-all text-muted-foreground">
          {profile.email}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <Badge variant="outline">{ROLE_LABEL[user.role ?? "user"]}</Badge>
        {status && <Badge variant={status.variant}>{status.label}</Badge>}
      </div>

      <p className="text-sm text-muted-foreground">
        Member since {formatDate(user.createdAt)}
      </p>

      {status?.link && (
        <Link
          href={status.link.href}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {status.link.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </section>
  )
}
