import Link from "next/link"

import { DataTable, type DataTableColumn } from "@/components/data-table"
import { UserAvatar } from "@/components/layout/user-avatar"
import { ListingThumb } from "@/components/listings/listing-thumb"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge"
import { SaleActions } from "@/components/orders/sale-actions"
import { formatDate, formatPrice } from "@/lib/format"
import { orderReference, SELLER_SALES_PATH, type Order } from "@/lib/orders"

const hrefFor = (order: Order) => `${SELLER_SALES_PATH}/${order._id}`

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

function Item({ order }: { order: Order }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ListingThumb
        src={order.listing.image ?? undefined}
        className="size-14"
      />
      <Link
        href={hrefFor(order)}
        className="line-clamp-2 min-w-0 font-medium whitespace-normal underline-offset-4 hover:underline"
      >
        {order.listing.title}
      </Link>
    </div>
  )
}

/** Who bought it and where it's going. */
function Buyer({ order }: { order: Order }) {
  const name = order.buyer?.name ?? order.shippingAddress.fullName
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <UserAvatar name={name} image={order.buyer?.image} size="sm" />
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {order.shippingAddress.city}
        </span>
      </div>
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

/** Orders for the seller's listings, each with its next step. */
export function SalesTable({ orders }: { orders: Order[] }) {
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
      className: "min-w-56 max-w-72 whitespace-normal",
      cell: (order) => <Item order={order} />,
    },
    {
      id: "buyer",
      header: "Buyer",
      className: "max-w-48",
      cell: (order) => <Buyer order={order} />,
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
        <SaleActions
          order={order}
          detailHref={hrefFor(order)}
          className="justify-end"
        />
      ),
    },
  ]

  return (
    <DataTable
      caption="Your sales"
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
          <Item order={order} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Buyer order={order} />
            <Statuses order={order} />
          </div>
          <SaleActions
            order={order}
            detailHref={hrefFor(order)}
            className="border-t pt-3 *:flex-1"
          />
        </article>
      )}
    />
  )
}
