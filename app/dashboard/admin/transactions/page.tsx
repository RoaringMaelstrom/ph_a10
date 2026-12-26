import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ReceiptText } from "lucide-react"

import { FilterTabs } from "@/components/filter-tabs"
import { TableSkeleton } from "@/components/table-skeleton"
import { Button } from "@/components/ui/button"
import {
  ADMIN_ORDERS_PATH,
  ADMIN_TRANSACTION_VIEWS,
  adminTransactionsHref,
  filtersKey,
  parseAdminTransactionsFilters,
} from "@/lib/admin"
import { requireRole } from "@/lib/dal"

import { AdminPageHeader } from "../_components/admin-page-header"
import { AdminSearch } from "../_components/admin-search"
import {
  TransactionsSummary,
  TransactionsSummarySkeleton,
} from "./_components/transactions-summary"
import { TransactionsResults } from "./_components/transactions-results"

export const metadata: Metadata = { title: "Transactions" }

export default async function AdminTransactionsPage({
  searchParams,
}: PageProps<"/dashboard/admin/transactions">) {
  await requireRole("admin")
  const filters = parseAdminTransactionsFilters(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Transactions"
        description="Every payment made through Stripe, and the revenue it adds up to."
      >
        <Button
          size="lg"
          variant="outline"
          className="self-start sm:self-auto"
          nativeButton={false}
          render={<Link href={ADMIN_ORDERS_PATH} />}
        >
          <ReceiptText data-icon="inline-start" />
          Orders
        </Button>
      </AdminPageHeader>

      {/* Totals don't depend on the filters: they stay put while the table reloads. */}
      <Suspense fallback={<TransactionsSummarySkeleton />}>
        <TransactionsSummary />
      </Suspense>

      <div className="flex flex-col gap-3 @4xl/main:flex-row @4xl/main:items-center @4xl/main:justify-between">
        <FilterTabs
          label="Filter by status"
          tabs={ADMIN_TRANSACTION_VIEWS.map((view) => ({
            label: view.label,
            href: adminTransactionsHref(filters, { status: view.value }),
            active: view.value === filters.status,
          }))}
        />
        <AdminSearch
          id="admin-transaction-search"
          label="Search transactions"
          placeholder="Transaction ID, order or person"
        />
      </div>

      <Suspense key={filtersKey(filters)} fallback={<TableSkeleton />}>
        <TransactionsResults filters={filters} />
      </Suspense>
    </div>
  )
}
