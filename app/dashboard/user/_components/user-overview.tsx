import { Heart, ReceiptText, Truck, Wallet } from "lucide-react"

import { ErrorState } from "@/components/error-state"
import { CardEmpty, OverviewCard } from "@/components/stats/overview-card"
import {
  MonthlyTrendCard,
  OverviewRow,
} from "@/components/stats/overview-sections"
import {
  RecentOrdersList,
  RecentReviewsList,
} from "@/components/stats/recent-orders"
import { StatGrid, StatTile } from "@/components/stats/stat-tile"
import { getUserStats } from "@/lib/data/stats"
import { formatNumber, formatPrice } from "@/lib/format"
import { BUYER_ORDERS_PATH, buyerOrdersHref } from "@/lib/orders"
import { MY_REVIEWS_PATH } from "@/lib/reviews"
import type { UserStats } from "@/lib/stats"
import { WISHLIST_PATH } from "@/lib/wishlist"

function plural(count: number, one: string, other: string): string {
  return `${formatNumber(count)} ${count === 1 ? one : other}`
}

/** The buyer's spending, orders and reviews, aggregated by the API. */
export async function UserOverview() {
  let stats: UserStats
  try {
    stats = await getUserStats()
  } catch (error) {
    console.error("[user] could not load the overview:", error)
    return (
      <ErrorState
        title="We couldn’t load your stats"
        description="The marketplace server didn’t respond. Your orders and reviews are still available from the menu."
      />
    )
  }

  const { totals } = stats

  return (
    <div className="flex flex-col gap-6">
      <StatGrid label="Your activity" columns={4}>
        <StatTile
          icon={Wallet}
          label="Total spent"
          value={formatPrice(totals.spent)}
          hint="Paid orders, after refunds"
        />
        <StatTile
          icon={ReceiptText}
          label="Orders placed"
          value={formatNumber(totals.orders)}
          hint="Since you joined"
          action={{ href: BUYER_ORDERS_PATH, label: "My orders" }}
        />
        <StatTile
          icon={Truck}
          label="On the way"
          value={formatNumber(totals.activeOrders)}
          hint="Paid, not delivered yet"
          action={
            totals.activeOrders > 0
              ? {
                  href: buyerOrdersHref(BUYER_ORDERS_PATH, {
                    status: "in-progress",
                  }),
                  label: "Track orders",
                }
              : undefined
          }
        />
        <StatTile
          icon={Heart}
          label="Wishlist"
          value={formatNumber(totals.wishlist)}
          hint={totals.wishlist === 1 ? "Saved item" : "Saved items"}
          action={
            totals.wishlist > 0
              ? { href: WISHLIST_PATH, label: "View wishlist" }
              : undefined
          }
        />
      </StatGrid>

      <OverviewRow>
        <MonthlyTrendCard
          id="user-spending"
          title="Spending by month"
          description="Paid orders after refunds, last 12 months"
          data={stats.monthly}
          kind="area"
          series={[{ key: "spent", label: "Spent", slot: "chart-1" }]}
          format="price"
          extras={[{ key: "orders", label: "Orders", format: "number" }]}
          empty="Nothing bought in the last 12 months."
        />
        <MonthlyTrendCard
          id="user-orders"
          title="Orders by month"
          description="Orders placed, last 12 months"
          data={stats.monthly}
          kind="column"
          series={[{ key: "orders", label: "Orders", slot: "chart-1" }]}
          format="number"
          empty="No orders in the last 12 months."
        />
      </OverviewRow>

      <OverviewRow>
        <OverviewCard
          id="user-recent-orders"
          title="Recent orders"
          action={
            stats.recentOrders.length
              ? { href: BUYER_ORDERS_PATH, label: "See all" }
              : undefined
          }
        >
          {stats.recentOrders.length ? (
            <RecentOrdersList
              orders={stats.recentOrders}
              counterpartLabel="Seller"
              orderHref={(id) => `${BUYER_ORDERS_PATH}/${id}`}
            />
          ) : (
            <CardEmpty>
              You haven’t ordered anything yet. Browse listings to find your
              first deal.
            </CardEmpty>
          )}
        </OverviewCard>
        <OverviewCard
          id="user-recent-reviews"
          title="Recent reviews"
          description={plural(totals.reviews, "review", "reviews") + " written"}
          action={
            stats.recentReviews.length
              ? { href: MY_REVIEWS_PATH, label: "See all" }
              : undefined
          }
        >
          {stats.recentReviews.length ? (
            <RecentReviewsList reviews={stats.recentReviews} />
          ) : (
            <CardEmpty>
              No reviews yet. You can rate a seller once your order is
              delivered.
            </CardEmpty>
          )}
        </OverviewCard>
      </OverviewRow>
    </div>
  )
}
