import {
  ClipboardCheck,
  Package,
  ReceiptText,
  Store,
  TrendingUp,
  Users,
} from "lucide-react"

import { ErrorState } from "@/components/error-state"
import { ChartCard } from "@/components/stats/chart-card"
import { RankedBars } from "@/components/stats/charts"
import {
  ListingStatusCard,
  MonthlyTrendCard,
  OverviewRow,
} from "@/components/stats/overview-sections"
import { StatGrid, StatTile } from "@/components/stats/stat-tile"
import { StatsTable } from "@/components/stats/stats-table"
import {
  ADMIN_LISTINGS_PATH,
  ADMIN_ORDERS_PATH,
  ADMIN_SELLERS_PATH,
  ADMIN_TRANSACTIONS_PATH,
  ADMIN_USERS_PATH,
  adminUserPath,
} from "@/lib/admin"
import { getAdminStats } from "@/lib/data/stats"
import { formatNumber, formatPrice } from "@/lib/format"
import { percentOf, type AdminStats } from "@/lib/stats"

function plural(count: number, one: string, other: string): string {
  return `${formatNumber(count)} ${count === 1 ? one : other}`
}

function categoryListingsHref(slug: string): string {
  return `${ADMIN_LISTINGS_PATH}?status=all&category=${encodeURIComponent(slug)}`
}

/** Platform-wide figures and trends, all aggregated by the API. */
export async function AdminOverview() {
  let stats: AdminStats
  try {
    stats = await getAdminStats()
  } catch (error) {
    console.error("[admin] could not load the overview:", error)
    return (
      <ErrorState
        title="We couldn’t load the platform stats"
        description="The marketplace server didn’t respond. The rest of the dashboard still works from the menu."
      />
    )
  }

  const { totals } = stats
  const categoryTotal = stats.topCategories.reduce(
    (sum, row) => sum + row.count,
    0
  )

  return (
    <div className="flex flex-col gap-6">
      <StatGrid label="Platform totals">
        <StatTile
          icon={TrendingUp}
          label="Revenue"
          value={formatPrice(totals.revenue)}
          hint="Paid orders, after refunds"
          action={{ href: ADMIN_TRANSACTIONS_PATH, label: "Transactions" }}
        />
        <StatTile
          icon={ReceiptText}
          label="Orders"
          value={formatNumber(totals.orders)}
          hint="Placed since launch"
          action={{ href: ADMIN_ORDERS_PATH, label: "Manage orders" }}
        />
        <StatTile
          icon={Users}
          label="Users"
          value={formatNumber(totals.users)}
          hint="Buyers and sellers"
          action={{ href: ADMIN_USERS_PATH, label: "Manage users" }}
        />
        <StatTile
          icon={Store}
          label="Approved sellers"
          value={formatNumber(totals.sellers)}
          hint="Can list items for sale"
        />
        <StatTile
          icon={Package}
          label="Listings"
          value={formatNumber(totals.listings)}
          hint={
            totals.pendingListings > 0
              ? `${plural(totals.pendingListings, "listing", "listings")} waiting for review`
              : "None waiting for review"
          }
          action={
            totals.pendingListings > 0
              ? { href: ADMIN_LISTINGS_PATH, label: "Review listings" }
              : undefined
          }
        />
        <StatTile
          icon={ClipboardCheck}
          label="Seller applications"
          value={formatNumber(totals.pendingApplications)}
          hint="Waiting for a decision"
          action={
            totals.pendingApplications > 0
              ? { href: ADMIN_SELLERS_PATH, label: "Review applications" }
              : undefined
          }
        />
      </StatGrid>

      <OverviewRow>
        <MonthlyTrendCard
          id="admin-revenue"
          title="Revenue by month"
          description="Paid orders after refunds, last 12 months"
          data={stats.monthly}
          kind="area"
          series={[{ key: "revenue", label: "Revenue", slot: "chart-1" }]}
          format="price"
          extras={[{ key: "orders", label: "Orders", format: "number" }]}
          empty="No paid orders in the last 12 months."
        />
        <MonthlyTrendCard
          id="admin-orders"
          title="Orders by month"
          description="Orders placed, last 12 months"
          data={stats.monthly}
          kind="column"
          series={[{ key: "orders", label: "Orders", slot: "chart-1" }]}
          format="number"
          empty="No orders in the last 12 months."
        />
      </OverviewRow>

      <ListingStatusCard
        id="admin-listing-status"
        counts={stats.listingStatus}
        empty="No listings yet. They’ll show here once sellers start listing."
      />

      <OverviewRow>
        <ChartCard
          id="admin-categories"
          title="Top categories"
          description="By number of listings"
          empty={
            stats.topCategories.length
              ? undefined
              : "No listings in any category yet."
          }
          chart={
            <RankedBars
              format="number"
              rows={stats.topCategories.map((row) => ({
                id: row.categoryId,
                label: row.name,
                href: categoryListingsHref(row.slug),
                value: row.count,
                detail: `${percentOf(row.count, categoryTotal)} of these listings`,
              }))}
            />
          }
          table={
            <StatsTable
              caption="Top categories"
              columns={[
                { header: "Category" },
                { header: "Listings", numeric: true },
              ]}
              rows={stats.topCategories.map((row) => ({
                key: row.categoryId,
                cells: [row.name, formatNumber(row.count)],
              }))}
            />
          }
        />
        <ChartCard
          id="admin-top-sellers"
          title="Top sellers"
          description="By revenue from paid orders"
          empty={stats.topSellers.length ? undefined : "No sales yet."}
          chart={
            <RankedBars
              format="price"
              rows={stats.topSellers.map((row) => ({
                id: row.sellerId,
                label: row.name,
                sublabel: row.businessName,
                href: adminUserPath(row.sellerId),
                value: row.revenue,
                detail: plural(row.orders, "order", "orders"),
              }))}
            />
          }
          table={
            <StatsTable
              caption="Top sellers"
              columns={[
                { header: "Seller" },
                { header: "Revenue", numeric: true },
                { header: "Orders", numeric: true },
              ]}
              rows={stats.topSellers.map((row) => ({
                key: row.sellerId,
                cells: [
                  row.businessName
                    ? `${row.name} (${row.businessName})`
                    : row.name,
                  formatPrice(row.revenue),
                  formatNumber(row.orders),
                ],
              }))}
            />
          }
        />
      </OverviewRow>

      <MonthlyTrendCard
        id="admin-applications"
        title="Seller applications"
        description="Submitted and approved, by month submitted"
        data={stats.sellerApplications}
        kind="column"
        series={[
          { key: "submitted", label: "Submitted", slot: "chart-1" },
          { key: "approved", label: "Approved", slot: "chart-2" },
        ]}
        format="number"
        extras={[{ key: "rejected", label: "Rejected", format: "number" }]}
        empty="No seller applications in the last 12 months."
      />
    </div>
  )
}
