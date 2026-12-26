import Link from "next/link"

import { DataTable, type DataTableColumn } from "@/components/data-table"
import { ListingThumb } from "@/components/listings/listing-thumb"
import { OrderActions } from "@/components/orders/order-actions"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge"
import { formatDate, formatPrice } from "@/lib/format"
import { orderReference, sellerDisplayName, type Order } from "@/lib/orders"

function OrderItemCell({ order, href }: { order: Order; href: string }) {
  const seller = sellerDisplayName(order)
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ListingThumb
        src={order.listing.image ?? undefined}
        className="size-14"
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <Link
          href={href}
          className="line-clamp-2 font-medium whitespace-normal underline-offset-4 hover:underline"
        >
          {order.listing.title}
        </Link>
        {seller && (
          <span className="truncate text-xs text-muted-foreground">
            from {seller}
          </span>
        )}
      </div>
    </div>
  )
}

function Reference({ order }: { order: Order }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-mono text-sm font-medium">
        {orderReference(order._id)}
      </span>
      <time
        dateTime={order.createdAt}
        className="text-xs text-muted-foreground"
      >
        {formatDate(order.createdAt)}
      </time>
    </div>
  )
}

function Statuses({ order }: { order: Order }) {
  return (
    <div className="flex flex-wrap items-start gap-1.5 md:flex-col">
      <OrderStatusBadge status={order.status} />
      <PaymentStatusBadge status={order.paymentStatus} />
    </div>
  )
}

/**
 * Orders the user placed. Each row links to its details and offers the
 * one thing to do next (pay, confirm delivery, review). `basePath` is the
 * list's own path: buyers and sellers keep their orders in different
 * dashboards.
 */
export function BuyerOrdersTable({
  orders,
  basePath,
}: {
  orders: Order[]
  basePath: string
}) {
  const hrefFor = (order: Order) => `${basePath}/${order._id}`

  const columns: DataTableColumn<Order>[] = [
    {
      id: "order",
      header: "Order",
      className: "w-32",
      cell: (order) => <Reference order={order} />,
    },
    {
      id: "item",
      header: "Item",
      className: "min-w-60 max-w-80 whitespace-normal",
      cell: (order) => <OrderItemCell order={order} href={hrefFor(order)} />,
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
      header: "Status",
      cell: (order) => <Statuses order={order} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (order) => (
        <OrderActions
          order={order}
          detailHref={hrefFor(order)}
          className="justify-end"
        />
      ),
    },
  ]

  return (
    <DataTable
      caption="Your orders"
      columns={columns}
      rows={orders}
      getRowKey={(order) => order._id}
      renderCard={(order) => (
        <article className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <Reference order={order} />
            <span className="font-heading font-bold tabular-nums">
              {formatPrice(order.amount)}
            </span>
          </div>
          <OrderItemCell order={order} href={hrefFor(order)} />
          <Statuses order={order} />
          <OrderActions
            order={order}
            detailHref={hrefFor(order)}
            className="border-t pt-3 *:flex-1"
          />
        </article>
      )}
    />
  )
}
