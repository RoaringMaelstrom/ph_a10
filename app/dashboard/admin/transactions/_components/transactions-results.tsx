import { Wallet } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import {
  adminTransactionsHref,
  type AdminTransaction,
  type AdminTransactionsFilters,
} from "@/lib/admin"
import { getAdminTransactions, type AdminPage } from "@/lib/data/admin"

import { NoMatches, PastLastPage } from "../../_components/result-states"
import { TransactionsTable } from "./transactions-table"

export async function TransactionsResults({
  filters,
}: {
  filters: AdminTransactionsFilters
}) {
  let result: AdminPage<AdminTransaction>
  try {
    result = await getAdminTransactions(filters)
  } catch (error) {
    console.error("[admin] could not load transactions:", error)
    return (
      <ErrorState
        title="We couldn’t load the transactions"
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
          firstPageHref={adminTransactionsHref(filters)}
        />
      )
    }
    if (filters.q) {
      return (
        <NoMatches
          query={filters.q}
          noun="transactions"
          hint="Search by transaction ID, order ID or reference, or the buyer’s or seller’s name."
          clearHref={adminTransactionsHref(filters, { q: undefined })}
        />
      )
    }
    return (
      <EmptyState
        icon={Wallet}
        title={
          filters.status === "all"
            ? "No transactions yet"
            : "No transactions here"
        }
        description={
          filters.status === "all"
            ? "Payments show up here once buyers start checking out."
            : "Payments with this status will show up here."
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultsCount
        meta={meta}
        shown={rows.length}
        noun={{ one: "transaction", other: "transactions" }}
      />
      <TransactionsTable rows={rows} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => adminTransactionsHref(filters, { page })}
      />
    </div>
  )
}
