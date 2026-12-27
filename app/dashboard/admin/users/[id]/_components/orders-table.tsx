import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { DataTable, type DataTableColumn } from "@/components/data-table"
import { ListingThumb } from "@/components/listings/listing-thumb"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge"
import {
  adminOrderPath,
  adminUserPath,
  type AdminOrderSummary,
} from "@/lib/admin"
import { formatDate, formatPrice } from "@/lib/format"

function Item({ order }: { order: AdminOrderSummary }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ListingThumb
        src={order.listing?.image ?? undefined}
        className="size-12"
      />
      <Link
        href={adminOrderPath(order._id)}
        className="line-clamp-2 font-medium whitespace-normal underline-offset-4 hover:underline"
      >
        {order.listing?.title ?? "Deleted listing"}
      </Link>
    </div>
  )
}

function Counterpart({ order }: { order: AdminOrderSummary }) {
  if (!order.counterpart) {
    return <span className="text-muted-foreground">Deleted account</span>
  }
  return (
    <Link
      href={adminUserPath(order.counterpart._id)}
      className="underline-offset-4 hover:underline"
    >
      {order.counterpart.name}
    </Link>
  )
}

/** Latest purchases or sales of one account, read-only. */
export function OrdersTable({
  id,
  title,
  counterpartLabel,
  orders,
  emptyIcon: EmptyIcon,
  emptyText,
  allHref,
}: {
  id: string
  title: string
  counterpartLabel: "Seller" | "Buyer"
  orders: AdminOrderSummary[]
  emptyIcon: LucideIcon
  emptyText: string
  /** The full list in Manage Orders, shown once there are orders. */
  allHref: string
}) {
  const headingId = `${id}-heading`

  const columns: DataTableColumn<AdminOrderSummary>[] = [
    {
      id: "item",
      header: "Item",
      className: "min-w-56 max-w-80",
      cell: (order) => <Item order={order} />,
    },
    {
      id: "counterpart",
      header: counterpartLabel,
      cell: (order) => <Counterpart order={order} />,
    },
    {
      id: "amount",
      header: "Amount",
      className: "text-right tabular-nums",
      cell: (order) => (
        <span className="font-medium">{formatPrice(order.amount)}</span>
      ),
    },
    {
      id: "status",
      header: "Order",
      cell: (order) => <OrderStatusBadge status={order.status} />,
    },
    {
      id: "payment",
      header: "Payment",
      cell: (order) => <PaymentStatusBadge status={order.paymentStatus} />,
    },
    {
      id: "date",
      header: "Date",
      className: "text-muted-foreground",
      cell: (order) => (
        <time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time>
      ),
    },
  ]

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={headingId} className="text-lg font-semibold">
          {title}
        </h2>
        {orders.length > 0 && (
          <Link
            href={allHref}
            className="-my-0.5 inline-flex min-h-6 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            See all in orders
          </Link>
        )}
      </div>
      {orders.length ? (
        <DataTable
          caption={title}
          columns={columns}
          rows={orders}
          getRowKey={(order) => order._id}
          renderCard={(order) => (
            <article className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <Item order={order} />
                <span className="font-heading font-bold tabular-nums">
                  {formatPrice(order.amount)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <OrderStatusBadge status={order.status} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
              <p className="flex flex-wrap justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                <span>
                  {counterpartLabel}: <Counterpart order={order} />
                </span>
                <time dateTime={order.createdAt}>
                  {formatDate(order.createdAt)}
                </time>
              </p>
            </article>
          )}
        />
      ) : (
        <p className="flex items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          <EmptyIcon className="size-4 shrink-0" aria-hidden="true" />
          {emptyText}
        </p>
      )}
    </section>
  )
}
