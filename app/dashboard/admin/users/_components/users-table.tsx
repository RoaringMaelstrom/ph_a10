"use client"

import Link from "next/link"
import { Eye } from "lucide-react"

import { DataTable, type DataTableColumn } from "@/components/data-table"
import { UserAvatar } from "@/components/layout/user-avatar"
import { Button } from "@/components/ui/button"
import { adminUserPath, type AdminUser, type UserView } from "@/lib/admin"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

import { AccountActionsMenu } from "../../_components/account-actions-menu"
import { AccountStatusBadge, RoleBadge } from "../../_components/account-badges"
import { UpdatingRows } from "../../_components/result-states"
import {
  accountActionsFor,
  useAccountModeration,
} from "../../_components/use-account-moderation"
import { useRowUpdates } from "../../_components/use-row-updates"

/** Whether an account still belongs in the current tab after an action. */
function inView(view: UserView, user: AdminUser): boolean {
  switch (view) {
    case "buyers":
      return user.role === "user"
    case "sellers":
      return user.role === "seller"
    case "banned":
      return user.isBanned
    default:
      return true
  }
}

function AccountCell({ user }: { user: AdminUser }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar name={user.name} image={user.image} />
      <div className="flex min-w-0 flex-col">
        <Link
          href={adminUserPath(user._id)}
          className="truncate font-medium underline-offset-4 hover:underline"
        >
          {user.name}
        </Link>
        <span className="truncate text-xs text-muted-foreground">
          {user.email}
        </span>
      </div>
    </div>
  )
}

export function UsersTable({
  users,
  view,
}: {
  users: AdminUser[]
  view: UserView
}) {
  const { rows, apply, isRefreshing } = useRowUpdates(users)
  const { request, dialogs, pendingId } = useAccountModeration({
    onDone: (target, patch) => {
      const current = rows.find((row) => row._id === target._id)
      if (!current) return
      apply(
        target._id,
        inView(view, { ...current, ...patch }) ? patch : "removed"
      )
    },
  })

  function menu(user: AdminUser) {
    return (
      <AccountActionsMenu
        user={user}
        actions={accountActionsFor(user)}
        onAction={(action) => request(action, user)}
        pending={pendingId === user._id}
        showListings={user.role === "seller"}
      />
    )
  }

  const columns: DataTableColumn<AdminUser>[] = [
    {
      id: "account",
      header: "Account",
      className: "max-w-72",
      cell: (user) => <AccountCell user={user} />,
    },
    {
      id: "role",
      header: "Role",
      cell: (user) => <RoleBadge user={user} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (user) => <AccountStatusBadge user={user} />,
    },
    {
      id: "joined",
      header: "Joined",
      className: "text-muted-foreground",
      cell: (user) => (
        <time dateTime={user.createdAt}>{formatDate(user.createdAt)}</time>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "w-px text-right",
      cell: (user) => <div className="flex justify-end">{menu(user)}</div>,
    },
  ]

  return (
    <>
      {rows.length ? (
        <DataTable
          caption="Buyer and seller accounts"
          columns={columns}
          rows={rows}
          getRowKey={(user) => user._id}
          className={cn(isRefreshing && "opacity-70 transition-opacity")}
          renderCard={(user) => (
            <article className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <AccountCell user={user} />
                {menu(user)}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <RoleBadge user={user} />
                <AccountStatusBadge user={user} />
              </div>
              <div className="flex items-center justify-between gap-2 border-t pt-3">
                <span className="text-xs text-muted-foreground">
                  Joined{" "}
                  <time dateTime={user.createdAt}>
                    {formatDate(user.createdAt)}
                  </time>
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href={adminUserPath(user._id)} />}
                >
                  <Eye data-icon="inline-start" />
                  View details
                </Button>
              </div>
            </article>
          )}
        />
      ) : (
        <UpdatingRows label="Updating accounts…" />
      )}
      {dialogs}
    </>
  )
}
