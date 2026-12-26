import { TableSkeleton } from "@/components/table-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

import { TransactionsSummarySkeleton } from "./_components/transactions-summary"

export default function AdminTransactionsLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">Loading transactions…</span>
      <div className="flex flex-col gap-4" aria-hidden="true">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <TransactionsSummarySkeleton />
      <Skeleton className="h-10 w-full max-w-sm rounded-xl" />
      <TableSkeleton />
    </div>
  )
}
