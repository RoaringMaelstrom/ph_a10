import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Ban,
  CalendarDays,
  FileText,
  Mail,
  MapPin,
  PauseCircle,
  Phone,
  ShoppingBag,
  Store,
} from "lucide-react"

import { UserAvatar } from "@/components/layout/user-avatar"
import { Button } from "@/components/ui/button"
import {
  adminSellersHref,
  ADMIN_USERS_PATH,
  sellerListingsHref,
  userOrdersHref,
  type AdminUserDetails,
} from "@/lib/admin"
import { getAdminUser } from "@/lib/data/admin"
import { requireRole } from "@/lib/dal"
import { formatDate, formatNumber, formatPrice } from "@/lib/format"
import { sellerDocumentHref } from "@/lib/seller-application"

import {
  AccountStatusBadge,
  AwaitingReviewBadge,
  RoleBadge,
} from "../../_components/account-badges"
import { AdminPageHeader } from "../../_components/admin-page-header"
import { OrdersTable } from "./_components/orders-table"
import { UserActions } from "./_components/user-actions"

export async function generateMetadata({
  params,
}: PageProps<"/dashboard/admin/users/[id]">): Promise<Metadata> {
  const { id } = await params
  const user = await getAdminUser(id).catch(() => null)
  return { title: user ? `${user.name} · Users` : "Account" }
}

function Notice({
  icon: Icon,
  title,
  reason,
}: {
  icon: typeof Ban
  title: string
  reason: string | null
}) {
  return (
    <div
      role="note"
      className="flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4"
    >
      <Icon
        className="mt-0.5 size-5 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm break-words text-muted-foreground">
          {reason ? (
            <>
              <span className="font-medium text-foreground">Reason:</span>{" "}
              {reason}
            </>
          ) : (
            "No reason was recorded."
          )}
        </p>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border bg-card p-4 shadow-card">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-heading text-2xl font-bold tabular-nums">{value}</dd>
      {hint && <dd className="text-xs text-muted-foreground">{hint}</dd>}
    </div>
  )
}

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <Icon
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="text-sm break-words">{children}</dd>
      </div>
    </div>
  )
}

function SellerSection({ user }: { user: AdminUserDetails }) {
  const application = user.application
  const pending = application?.status === "pending" && application.submittedAt

  return (
    <section
      aria-labelledby="seller-heading"
      className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="seller-heading"
          className="flex items-center gap-2 text-lg font-semibold"
        >
          <Store className="size-5 text-muted-foreground" aria-hidden="true" />
          Seller profile
        </h2>
        {pending && <AwaitingReviewBadge />}
      </div>

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col">
          <dt className="text-xs text-muted-foreground">Business name</dt>
          <dd className="text-sm font-medium break-words">
            {user.businessName ?? application?.businessName ?? "Not provided"}
          </dd>
        </div>
        {application?.submittedAt && (
          <div className="flex flex-col">
            <dt className="text-xs text-muted-foreground">Application sent</dt>
            <dd className="text-sm">
              <time dateTime={application.submittedAt}>
                {formatDate(application.submittedAt)}
              </time>
              {application.reviewedAt && (
                <>
                  {" · reviewed "}
                  <time dateTime={application.reviewedAt}>
                    {formatDate(application.reviewedAt)}
                  </time>
                </>
              )}
            </dd>
          </div>
        )}
        {(user.businessDescription ?? application?.businessDescription) && (
          <div className="flex flex-col sm:col-span-2">
            <dt className="text-xs text-muted-foreground">
              About the business
            </dt>
            <dd className="text-sm break-words whitespace-pre-line">
              {user.businessDescription ?? application?.businessDescription}
            </dd>
          </div>
        )}
        {application?.status === "rejected" && application.rejectionReason && (
          <div className="flex flex-col sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Rejection reason</dt>
            <dd className="text-sm break-words text-destructive">
              {application.rejectionReason}
            </dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap gap-2 border-t pt-4">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href={sellerListingsHref(user._id)} />}
        >
          View listings
        </Button>
        {application?.nidOrDocument && (
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <a
                href={sellerDocumentHref(application)}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            <FileText data-icon="inline-start" />
            Open document
            <span className="sr-only"> (opens in a new tab)</span>
          </Button>
        )}
        {pending && (
          <Button
            size="sm"
            nativeButton={false}
            render={
              <Link
                href={adminSellersHref(
                  { status: "pending", page: 1 },
                  { q: user.email }
                )}
              />
            }
          >
            Review application
          </Button>
        )}
      </div>
    </section>
  )
}

export default async function AdminUserPage({
  params,
}: PageProps<"/dashboard/admin/users/[id]">) {
  await requireRole("admin")
  const { id } = await params
  const user = await getAdminUser(id)
  if (!user) notFound()

  const isSeller = user.role === "seller"
  const showSeller = isSeller || Boolean(user.application?.submittedAt)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title={user.name}
        crumbs={[{ label: "Users", href: ADMIN_USERS_PATH }]}
      >
        <UserActions user={user} />
      </AdminPageHeader>

      {user.isBanned && (
        <Notice
          icon={Ban}
          title="This account is banned"
          reason={user.banReason}
        />
      )}
      {!user.isBanned && isSeller && user.isSuspended && (
        <Notice
          icon={PauseCircle}
          title="Selling is paused for this seller"
          reason={user.suspendReason}
        />
      )}

      <div className="grid gap-6 @4xl/main:grid-cols-3">
        <section
          aria-labelledby="profile-heading"
          className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card"
        >
          <h2 id="profile-heading" className="sr-only">
            Profile
          </h2>
          <div className="flex items-center gap-4">
            <UserAvatar name={user.name} image={user.image} size="lg" />
            <div className="flex min-w-0 flex-col gap-2">
              <p className="font-semibold break-words">{user.name}</p>
              <div className="flex flex-wrap gap-1.5">
                <RoleBadge user={user} />
                <AccountStatusBadge user={user} />
              </div>
            </div>
          </div>
          <dl className="flex flex-col gap-3">
            <Detail icon={Mail} label="Email">
              <a
                href={`mailto:${user.email}`}
                className="underline-offset-4 hover:underline"
              >
                {user.email}
              </a>
            </Detail>
            <Detail icon={Phone} label="Phone">
              {user.phone ?? "Not provided"}
            </Detail>
            <Detail icon={MapPin} label="Address">
              {user.address ?? "Not provided"}
            </Detail>
            <Detail icon={CalendarDays} label="Joined">
              <time dateTime={user.createdAt}>
                {formatDate(user.createdAt)}
              </time>
            </Detail>
          </dl>
        </section>

        <div className="flex flex-col gap-6 @4xl/main:col-span-2">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat
              label="Orders placed"
              value={formatNumber(user.stats.orders)}
            />
            <Stat label="Total spent" value={formatPrice(user.stats.spent)} />
            {isSeller && (
              <>
                <Stat
                  label="Live listings"
                  value={formatNumber(user.stats.liveListings)}
                  hint={`of ${formatNumber(user.stats.listings)} listed`}
                />
                <Stat
                  label="Items sold"
                  value={formatNumber(user.stats.sales)}
                />
                <Stat label="Revenue" value={formatPrice(user.stats.revenue)} />
              </>
            )}
          </dl>
          {showSeller && <SellerSection user={user} />}
        </div>
      </div>

      <OrdersTable
        id="purchases"
        title="Recent purchases"
        counterpartLabel="Seller"
        orders={user.orders}
        emptyIcon={ShoppingBag}
        emptyText={`${user.name} hasn’t bought anything yet.`}
        allHref={userOrdersHref(user.email)}
      />
      {isSeller && (
        <OrdersTable
          id="sales"
          title="Recent sales"
          counterpartLabel="Buyer"
          orders={user.sales}
          emptyIcon={Store}
          emptyText="No sales yet."
          allHref={userOrdersHref(user.email)}
        />
      )}
    </div>
  )
}
