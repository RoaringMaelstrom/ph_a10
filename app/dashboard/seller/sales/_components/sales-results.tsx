import Link from "next/link"
import { ClipboardList, SearchX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Pagination } from "@/components/pagination"
import { ResultsCount } from "@/components/results-count"
import { Button } from "@/components/ui/button"
import { getMySales, type BuyerOrdersPage } from "@/lib/data/orders"
import { salesHref, type SalesFilters, type SalesTab } from "@/lib/orders"
import { SELLER_LISTINGS_PATH } from "@/lib/seller"

import { SalesTable } from "./sales-table"

const EMPTY_TAB: Record<
  Exclude<SalesTab, "all">,
  { title: string; description: string }
> = {
  "to-ship": {
    title: "Nothing to ship",
    description:
      "You’re all caught up. New paid orders land here, ready to send.",
  },
  shipped: {
    title: "Nothing in transit",
    description:
      "Orders you’ve sent stay here until the buyer confirms they arrived.",
  },
  delivered: {
    title: "No deliveries yet",
    description: "Completed orders show up here once the buyer has them.",
  },
  refunded: {
    title: "No refunds",
    description: "Orders an admin refunded to the buyer would show up here.",
  },
}

/** The paginated sales list under the status tabs. */
export async function SalesResults({ filters }: { filters: SalesFilters }) {
  let result: BuyerOrdersPage
  try {
    result = await getMySales(filters)
  } catch (error) {
    console.error("[orders] could not load sales:", error)
    return (
      <ErrorState
        title="We couldn’t load your sales"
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
          description={`There ${meta.totalPages === 1 ? "is only 1 page" : `are only ${meta.totalPages} pages`} of sales here.`}
        >
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <Link href={salesHref({ status: filters.status, page: 1 })} />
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
          icon={ClipboardList}
          title="No sales yet"
          description="When a buyer pays for one of your listings, the order shows up here for you to ship."
        >
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href={SELLER_LISTINGS_PATH} />}
          >
            Go to my listings
          </Button>
        </EmptyState>
      )
    }

    const empty = EMPTY_TAB[filters.status]
    return (
      <EmptyState
        icon={ClipboardList}
        title={empty.title}
        description={empty.description}
      >
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={salesHref({})} />}
        >
          Show all sales
        </Button>
      </EmptyState>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultsCount
        meta={meta}
        shown={orders.length}
        noun={{ one: "sale", other: "sales" }}
      />
      <SalesTable orders={orders} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => salesHref({ status: filters.status, page })}
      />
    </div>
  )
}
