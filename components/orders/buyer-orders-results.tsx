import Link from "next/link"
import { SearchX, ShoppingBag } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { BuyerOrdersTable } from "@/components/orders/buyer-orders-table"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { Button } from "@/components/ui/button"
import { getMyOrders, type BuyerOrdersPage } from "@/lib/data/orders"
import {
  buyerOrdersHref,
  type BuyerOrdersFilters,
  type BuyerOrdersTab,
} from "@/lib/orders"

const EMPTY_TAB: Record<
  Exclude<BuyerOrdersTab, "all">,
  { title: string; description: string }
> = {
  "to-pay": {
    title: "Nothing to pay for",
    description: "Orders you haven’t paid for yet show up here.",
  },
  "in-progress": {
    title: "Nothing on its way",
    description:
      "Paid orders stay here while the seller prepares and ships them.",
  },
  delivered: {
    title: "No deliveries yet",
    description:
      "Once you confirm an order has arrived, it moves here and you can review the seller.",
  },
  cancelled: {
    title: "No cancelled orders",
    description: "Cancelled and refunded orders would show up here.",
  },
}

function BrowseButton() {
  return (
    <Button size="lg" nativeButton={false} render={<Link href="/listings" />}>
      Browse listings
    </Button>
  )
}

/** The paginated order list under the status tabs. */
export async function BuyerOrdersResults({
  filters,
  basePath,
}: {
  filters: BuyerOrdersFilters
  basePath: string
}) {
  let result: BuyerOrdersPage
  try {
    result = await getMyOrders(filters)
  } catch (error) {
    console.error("[orders] could not load orders:", error)
    return (
      <ErrorState
        title="We couldn’t load your orders"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  const { orders, meta } = result

  if (!orders.length) {
    if (filters.page > 1 && meta.total > 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="This page is empty"
          description={`There ${meta.totalPages === 1 ? "is only 1 page" : `are only ${meta.totalPages} pages`} of orders here.`}
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <Link
                href={buyerOrdersHref(basePath, {
                  status: filters.status,
                  page: 1,
                })}
              />
            }
          >
            Back to page 1
          </Button>
        </EmptyState>
      )
    }

    if (filters.status === "all") {
      return (
        <EmptyState
          icon={ShoppingBag}
          title="No orders yet"
          description="When you buy something, you can follow it here from payment to delivery."
        >
          <BrowseButton />
        </EmptyState>
      )
    }

    const empty = EMPTY_TAB[filters.status]
    return (
      <EmptyState
        icon={ShoppingBag}
        title={empty.title}
        description={empty.description}
      >
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={buyerOrdersHref(basePath, {})} />}
        >
          Show all orders
        </Button>
      </EmptyState>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultsCount
        meta={meta}
        shown={orders.length}
        noun={{ one: "order", other: "orders" }}
      />
      <BuyerOrdersTable orders={orders} basePath={basePath} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) =>
          buyerOrdersHref(basePath, { status: filters.status, page })
        }
      />
    </div>
  )
}
