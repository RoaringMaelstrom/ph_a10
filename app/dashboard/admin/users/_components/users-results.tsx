import Link from "next/link"
import { Users } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { Button } from "@/components/ui/button"
import {
  adminUsersHref,
  type AdminUser,
  type AdminUsersFilters,
  type UserView,
} from "@/lib/admin"
import { getAdminUsers, type AdminPage } from "@/lib/data/admin"

import { NoMatches, PastLastPage } from "../../_components/result-states"
import { UsersTable } from "./users-table"

const EMPTY_VIEW: Record<UserView, { title: string; description: string }> = {
  all: {
    title: "No accounts yet",
    description: "Buyers and sellers show up here as soon as they register.",
  },
  buyers: {
    title: "No buyers",
    description: "Accounts that only buy show up here.",
  },
  sellers: {
    title: "No sellers",
    description:
      "Seller accounts show up here, including those still waiting for review.",
  },
  banned: {
    title: "No banned accounts",
    description: "Nobody is banned right now.",
  },
}

export async function UsersResults({
  filters,
}: {
  filters: AdminUsersFilters
}) {
  let result: AdminPage<AdminUser>
  try {
    result = await getAdminUsers(filters)
  } catch (error) {
    console.error("[admin] could not load users:", error)
    return (
      <ErrorState
        title="We couldn’t load the accounts"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  const { rows, meta } = result

  if (!rows.length) {
    if (filters.page > 1 && meta.total > 0) {
      return (
        <PastLastPage
          totalPages={meta.totalPages}
          firstPageHref={adminUsersHref(filters)}
        />
      )
    }
    if (filters.q) {
      return (
        <NoMatches
          query={filters.q}
          noun="accounts"
          clearHref={adminUsersHref(filters, { q: undefined })}
        />
      )
    }
    const empty = EMPTY_VIEW[filters.view]
    return (
      <EmptyState
        icon={Users}
        title={empty.title}
        description={empty.description}
      >
        {filters.view !== "all" && (
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href={adminUsersHref(filters, { view: "all" })} />}
          >
            Show all accounts
          </Button>
        )}
      </EmptyState>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultsCount
        meta={meta}
        shown={rows.length}
        noun={{ one: "account", other: "accounts" }}
      />
      <UsersTable users={rows} view={filters.view} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => adminUsersHref(filters, { page })}
      />
    </div>
  )
}
