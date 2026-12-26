import Link from "next/link"
import { Eye } from "lucide-react"

import { DataTable, type DataTableColumn } from "@/components/data-table"
import { ListingThumb } from "@/components/listings/listing-thumb"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge"
import { Button } from "@/components/ui/button"
import { adminOrderPath, adminUserPath, type AdminOrder } from "@/lib/admin"
import { formatDate, formatPrice } from "@/lib/format"
import { orderReference, sellerDisplayName } from "@/lib/orders"

function Reference({ order }: { order: AdminOrder }) {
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

function Item({ order }: { order: AdminOrder }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ListingThumb
        src={order.listing.image ?? undefined}
        className="size-12"
      />
      <Link
        href={adminOrderPath(order._id)}
        className="line-clamp-2 min-w-0 font-medium whitespace-normal underline-offset-4 hover:underline"
      >
        {order.listing.title}
      </Link>
    </div>
  )
}

function Person({
  person,
  name,
}: {
  person: { _id: string; name: string; email?: string | null } | null
  name?: string | null
}) {
  if (!person) {
    return <span className="text-muted-foreground">Deleted account</span>
  }
  return (
    <div className="flex min-w-0 flex-col">
      <Link
        href={adminUserPath(person._id)}
        className="truncate font-medium underline-offset-4 hover:underline"
      >
        {name || person.name}
      </Link>
      {person.email && (
        <span className="truncate text-xs text-muted-foreground">
          {person.email}
        </span>
      )}
    </div>
  )
}

function Statuses({ order }: { order: AdminOrder }) {
  return (
    <div className="flex flex-wrap items-start gap-1.5 md:flex-col">
      <OrderStatusBadge status={order.status} />
      <PaymentStatusBadge status={order.paymentStatus} />
    </div>
  )
}

function ViewButton({ order }: { order: AdminOrder }) {
  return (
    <Button
      size="sm"
      variant="outline"
      nativeButton={false}
      render={<Link href={adminOrderPath(order._id)} />}
      aria-label={`View order ${orderReference(order._id)}`}
    >
      <Eye data-icon="inline-start" />
      View
    </Button>
  )
}

/** Every order on the platform, read-only; refunds happen on the details. */
export function AdminOrdersTable({ orders }: { orders: AdminOrder[] }) {
  const columns: DataTableColumn<AdminOrder>[] = [
    {
      id: "order",
      header: "Order",
      className: "w-28",
      cell: (order) => <Reference order={order} />,
    },
    {
      id: "item",
      header: "Item",
      className: "min-w-52 max-w-64 whitespace-normal",
      cell: (order) => <Item order={order} />,
    },
    {
      id: "buyer",
      header: "Buyer",
      className: "max-w-44",
      cell: (order) => <Person person={order.buyer ?? null} />,
    },
    {
      id: "seller",
      header: "Seller",
      className: "max-w-44",
      cell: (order) => (
        <Person person={order.seller} name={sellerDisplayName(order)} />
      ),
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
      cell: (order) => <ViewButton order={order} />,
    },
  ]

  return (
    <DataTable
      caption="Orders"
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
          <Statuses order={order} />
          <dl className="grid grid-cols-2 gap-3 border-t pt-3 text-sm">
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Buyer</dt>
              <dd className="min-w-0">
                <Person person={order.buyer ?? null} />
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Seller</dt>
              <dd className="min-w-0">
                <Person person={order.seller} name={sellerDisplayName(order)} />
              </dd>
            </div>
          </dl>
          <div className="*:w-full">
            <ViewButton order={order} />
          </div>
        </article>
      )}
    />
  )
}
