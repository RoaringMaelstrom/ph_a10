import Link from "next/link"
import { ReceiptText } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { Button } from "@/components/ui/button"
import {
  adminOrdersHref,
  type AdminOrder,
  type AdminOrdersFilters,
} from "@/lib/admin"
import { getAdminOrders, type AdminPage } from "@/lib/data/admin"

import { NoMatches, PastLastPage } from "../../_components/result-states"
import { AdminOrdersTable } from "./orders-table"

function narrowed(filters: AdminOrdersFilters): boolean {
  return filters.payment !== "all" || Boolean(filters.from || filters.to)
}

export async function AdminOrdersResults({
  filters,
}: {
  filters: AdminOrdersFilters
}) {
  let result: AdminPage<AdminOrder>
  try {
    result = await getAdminOrders(filters)
  } catch (error) {
    console.error("[admin] could not load orders:", error)
    return (
      <ErrorState
        title="We couldn’t load the orders"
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
          firstPageHref={adminOrdersHref(filters)}
        />
      )
    }
    if (filters.q) {
      return (
        <NoMatches
          query={filters.q}
          noun="orders"
          hint="Search by order ID, its 8-character reference, or the buyer’s or seller’s name or email."
          clearHref={adminOrdersHref(filters, { q: undefined })}
        />
      )
    }
    if (narrowed(filters)) {
      return (
        <EmptyState
          icon={ReceiptText}
          title="No orders match these filters"
          description="Try another payment status or a wider date range."
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <Link
                href={adminOrdersHref(filters, {
                  payment: "all",
                  from: undefined,
                  to: undefined,
                })}
              />
            }
          >
            Clear filters
          </Button>
        </EmptyState>
      )
    }
    return (
      <EmptyState
        icon={ReceiptText}
        title={filters.status === "all" ? "No orders yet" : "No orders here"}
        description={
          filters.status === "all"
            ? "Orders appear here as soon as buyers place them."
            : "Orders with this status will show up here."
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultsCount
        meta={meta}
        shown={rows.length}
        noun={{ one: "order", other: "orders" }}
      />
      <AdminOrdersTable orders={rows} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => adminOrdersHref(filters, { page })}
      />
    </div>
  )
}
