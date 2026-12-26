import Link from "next/link"
import { ClipboardCheck, Store } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { Button } from "@/components/ui/button"
import {
  adminSellersHref,
  type AdminSeller,
  type AdminSellersFilters,
  type SellerView,
} from "@/lib/admin"
import { getAdminSellers, type AdminPage } from "@/lib/data/admin"

import { NoMatches, PastLastPage } from "../../_components/result-states"
import { SellersTable } from "./sellers-table"

const EMPTY_VIEW: Record<SellerView, { title: string; description: string }> = {
  pending: {
    title: "You’re all caught up",
    description:
      "No seller applications are waiting. New ones appear here as soon as they’re sent.",
  },
  approved: {
    title: "No approved sellers yet",
    description: "Sellers appear here once you approve their application.",
  },
  suspended: {
    title: "No suspended sellers",
    description: "Every approved seller can sell right now.",
  },
  rejected: {
    title: "No rejected applications",
    description: "Applications you turn down appear here with your reason.",
  },
}

const NOUN: Record<SellerView, { one: string; other: string }> = {
  pending: { one: "application", other: "applications" },
  approved: { one: "seller", other: "sellers" },
  suspended: { one: "seller", other: "sellers" },
  rejected: { one: "application", other: "applications" },
}

export async function SellersResults({
  filters,
}: {
  filters: AdminSellersFilters
}) {
  let result: AdminPage<AdminSeller>
  try {
    result = await getAdminSellers(filters)
  } catch (error) {
    console.error("[admin] could not load sellers:", error)
    return (
      <ErrorState
        title="We couldn’t load the sellers"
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
          firstPageHref={adminSellersHref(filters)}
        />
      )
    }
    if (filters.q) {
      return (
        <NoMatches
          query={filters.q}
          noun={NOUN[filters.status].other}
          clearHref={adminSellersHref(filters, { q: undefined })}
        />
      )
    }
    const empty = EMPTY_VIEW[filters.status]
    return (
      <EmptyState
        icon={filters.status === "pending" ? ClipboardCheck : Store}
        title={empty.title}
        description={empty.description}
      >
        {filters.status !== "approved" && (
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <Link href={adminSellersHref(filters, { status: "approved" })} />
            }
          >
            Show approved sellers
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
        noun={NOUN[filters.status]}
      />
      <SellersTable sellers={rows} view={filters.status} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => adminSellersHref(filters, { page })}
      />
    </div>
  )
}
