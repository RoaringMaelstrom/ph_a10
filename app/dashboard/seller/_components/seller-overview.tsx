import {
  PackageCheck,
  ReceiptText,
  Star,
  Tag,
  TrendingUp,
  Truck,
} from "lucide-react"

import { ErrorState } from "@/components/error-state"
import { CardEmpty, OverviewCard } from "@/components/stats/overview-card"
import {
  ListingStatusCard,
  MonthlyTrendCard,
  OverviewRow,
} from "@/components/stats/overview-sections"
import { RecentOrdersList } from "@/components/stats/recent-orders"
import { StatGrid, StatTile } from "@/components/stats/stat-tile"
import { getSellerStats } from "@/lib/data/stats"
import { formatNumber, formatPrice } from "@/lib/format"
import { salesHref, SELLER_SALES_PATH } from "@/lib/orders"
import { SELLER_LISTINGS_PATH } from "@/lib/seller"
import type { SellerStats } from "@/lib/stats"

function plural(count: number, one: string, other: string): string {
  return `${formatNumber(count)} ${count === 1 ? one : other}`
}

/** The seller's sales, listings and rating, aggregated by the API. */
export async function SellerOverview() {
  let stats: SellerStats
  try {
    stats = await getSellerStats()
  } catch (error) {
    console.error("[seller] could not load the overview:", error)
    return (
      <ErrorState
        title="We couldn’t load your shop stats"
        description="The marketplace server didn’t respond. Your listings and sales are still available from the menu."
      />
    )
  }

  const { totals } = stats

  return (
    <div className="flex flex-col gap-6">
      <StatGrid label="Your shop">
        <StatTile
          icon={TrendingUp}
          label="Revenue"
          value={formatPrice(totals.revenue)}
          hint="Paid orders, after refunds"
        />
        <StatTile
          icon={ReceiptText}
          label="Orders received"
          value={formatNumber(totals.orders)}
          hint="Paid by the buyer"
          action={{ href: SELLER_SALES_PATH, label: "My sales" }}
        />
        <StatTile
          icon={Truck}
          label="To ship"
          value={formatNumber(totals.pendingShipments)}
          hint={
            totals.pendingShipments > 0
              ? "Paid and waiting for you"
              : "You’re all caught up"
          }
          action={
            totals.pendingShipments > 0
              ? { href: salesHref({ status: "to-ship" }), label: "Ship orders" }
              : undefined
          }
        />
        <StatTile
          icon={Tag}
          label="Live listings"
          value={formatNumber(totals.liveListings)}
          hint={
            totals.pendingListings > 0
              ? `${plural(totals.pendingListings, "listing", "listings")} in review`
              : "None in review"
          }
          action={{ href: SELLER_LISTINGS_PATH, label: "My listings" }}
        />
        <StatTile
          icon={PackageCheck}
          label="Items sold"
          value={formatNumber(totals.soldListings)}
          hint={
            totals.listings > 0
              ? `Of ${plural(totals.listings, "listing", "listings")}`
              : "Nothing listed yet"
          }
        />
        <StatTile
          icon={Star}
          label="Rating"
          value={
            totals.rating.count > 0
              ? `${totals.rating.average.toFixed(1)} / 5`
              : "No ratings"
          }
          hint={
            totals.rating.count > 0
              ? `From ${plural(totals.rating.count, "review", "reviews")}`
              : "Buyers rate you after delivery"
          }
        />
      </StatGrid>

      <OverviewRow>
        <MonthlyTrendCard
          id="seller-revenue"
          title="Revenue by month"
          description="Paid orders after refunds, last 12 months"
          data={stats.monthly}
          kind="area"
          series={[{ key: "revenue", label: "Revenue", slot: "chart-1" }]}
          format="price"
          extras={[{ key: "orders", label: "Orders", format: "number" }]}
          empty="No sales in the last 12 months. Revenue shows here once buyers pay for your items."
        />
        <MonthlyTrendCard
          id="seller-orders"
          title="Orders by month"
          description="Paid orders received, last 12 months"
          data={stats.monthly}
          kind="column"
          series={[{ key: "orders", label: "Orders", slot: "chart-1" }]}
          format="number"
          empty="No orders in the last 12 months."
        />
      </OverviewRow>

      <ListingStatusCard
        id="seller-listing-status"
        counts={stats.listingStatus}
        empty="You haven’t listed anything yet."
      />
      <OverviewCard
        id="seller-recent-orders"
        title="Recent orders"
        description="The latest orders buyers have paid for"
        action={
          stats.recentOrders.length
            ? { href: SELLER_SALES_PATH, label: "See all" }
            : undefined
        }
      >
        {stats.recentOrders.length ? (
          <RecentOrdersList
            orders={stats.recentOrders}
            counterpartLabel="Buyer"
            orderHref={(id) => `${SELLER_SALES_PATH}/${id}`}
          />
        ) : (
          <CardEmpty>No orders yet. They’ll show here once paid.</CardEmpty>
        )}
      </OverviewCard>
    </div>
  )
}
