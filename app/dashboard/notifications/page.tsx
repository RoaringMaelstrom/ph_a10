import type { Metadata } from "next"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { FilterTabs } from "@/components/filter-tabs"
import { dashboardPathFor } from "@/lib/auth-redirect"
import { requireUser } from "@/lib/dal"
import {
  NOTIFICATION_VIEWS,
  notificationsHref,
  parseNotificationsFilters,
} from "@/lib/notifications"

import { NotificationsList } from "./_components/notifications-list"

export const metadata: Metadata = { title: "Notifications" }

export default async function NotificationsPage({
  searchParams,
}: PageProps<"/dashboard/notifications">) {
  const user = await requireUser()
  const filters = parseNotificationsFilters(await searchParams)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: dashboardPathFor(user.role) },
            { label: "Notifications" },
          ]}
        />
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">
            Updates on your orders, listings and account. Open one to go
            straight to it.
          </p>
        </div>
      </div>

      <FilterTabs
        label="Filter notifications"
        tabs={NOTIFICATION_VIEWS.map((view) => ({
          label: view.label,
          href: notificationsHref({ view: view.value, page: 1 }),
          active: view.value === filters.view,
        }))}
      />

      <NotificationsList userId={user.id} filters={filters} />
    </div>
  )
}
