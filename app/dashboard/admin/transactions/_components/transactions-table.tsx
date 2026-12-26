import Link from "next/link"

import { CopyButton } from "@/components/copy-button"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { TransactionStatusBadge } from "@/components/orders/order-status-badge"
import {
  adminOrderPath,
  adminUserPath,
  paymentMethodLabel,
  type AdminTransaction,
} from "@/lib/admin"
import { formatDateTime, formatPrice } from "@/lib/format"
import { orderReference } from "@/lib/orders"

function TransactionId({ row }: { row: AdminTransaction }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="flex min-w-0 items-center gap-1">
        <span className="truncate font-mono text-sm font-medium">
          {row.transactionId}
        </span>
        <CopyButton value={row.transactionId} label="transaction ID" />
      </span>
      <time dateTime={row.createdAt} className="text-xs text-muted-foreground">
        {formatDateTime(row.createdAt)}
      </time>
    </div>
  )
}

function OrderLink({ row }: { row: AdminTransaction }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <Link
        href={adminOrderPath(row.orderId)}
        className="font-mono text-sm font-medium underline-offset-4 hover:underline"
      >
        {orderReference(row.orderId)}
      </Link>
      {row.listingTitle && (
        <span className="truncate text-xs text-muted-foreground">
          {row.listingTitle}
        </span>
      )}
    </div>
  )
}

function Person({
  person,
  name,
}: {
  person: { _id: string; name: string } | null
  name?: string | null
}) {
  if (!person) {
    return <span className="text-muted-foreground">Deleted account</span>
  }
  return (
    <Link
      href={adminUserPath(person._id)}
      className="block truncate underline-offset-4 hover:underline"
    >
      {name || person.name}
    </Link>
  )
}

const sellerName = (row: AdminTransaction) =>
  row.seller?.businessName || row.seller?.name

/** Payment attempts across the platform, newest first. */
export function TransactionsTable({ rows }: { rows: AdminTransaction[] }) {
  const columns: DataTableColumn<AdminTransaction>[] = [
    {
      id: "transaction",
      header: "Transaction",
      className: "w-56",
      cell: (row) => <TransactionId row={row} />,
    },
    {
      id: "order",
      header: "Order",
      className: "max-w-48",
      cell: (row) => <OrderLink row={row} />,
    },
    {
      id: "buyer",
      header: "Buyer",
      className: "max-w-40",
      cell: (row) => <Person person={row.buyer} />,
    },
    {
      id: "seller",
      header: "Seller",
      className: "max-w-40",
      cell: (row) => <Person person={row.seller} name={sellerName(row)} />,
    },
    {
      id: "amount",
      header: "Amount",
      className: "text-right tabular-nums",
      cell: (row) => (
        <span className="font-medium">{formatPrice(row.amount)}</span>
      ),
    },
    {
      id: "method",
      header: "Method",
      className: "text-muted-foreground",
      cell: (row) => paymentMethodLabel(row.method),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <TransactionStatusBadge status={row.status} />,
    },
  ]

  return (
    <DataTable
      caption="Transactions"
      columns={columns}
      rows={rows}
      getRowKey={(row) => row._id}
      renderCard={(row) => (
        <article className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <TransactionId row={row} />
            <span className="font-heading font-bold tabular-nums">
              {formatPrice(row.amount)}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <OrderLink row={row} />
            <TransactionStatusBadge status={row.status} />
          </div>
          <dl className="grid grid-cols-3 gap-3 border-t pt-3 text-sm">
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Buyer</dt>
              <dd className="min-w-0">
                <Person person={row.buyer} />
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Seller</dt>
              <dd className="min-w-0">
                <Person person={row.seller} name={sellerName(row)} />
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Method</dt>
              <dd className="truncate">{paymentMethodLabel(row.method)}</dd>
            </div>
          </dl>
        </article>
      )}
    />
  )
}
