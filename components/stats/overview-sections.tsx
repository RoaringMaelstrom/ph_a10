import { formatNumber, formatPrice } from "@/lib/format"
import {
  formatMonth,
  LISTING_STATUS_PARTS,
  percentOf,
  type ListingStatusCounts,
} from "@/lib/stats"
import { cn } from "@/lib/utils"

import { ChartCard } from "./chart-card"
import {
  MonthlyChart,
  SegmentedBar,
  type ChartSlot,
  type MonthlyRow,
  type ValueFormat,
} from "./charts"
import { OverviewCardSkeleton } from "./overview-card"
import { StatGridSkeleton } from "./stat-tile"
import { StatsTable } from "./stats-table"

/** Heading and quick actions at the top of each dashboard's home page. */
export function OverviewHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  /** Quick actions. */
  children?: React.ReactNode
}) {
  return (
    <header className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">{eyebrow}</p>
        <h1 className="text-3xl font-bold break-words">{title}</h1>
        <p className="max-w-2xl text-muted-foreground">{description}</p>
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </header>
  )
}

function display(value: number, format: ValueFormat): string {
  return format === "price" ? formatPrice(value) : formatNumber(value)
}

/** Twelve months of one figure, with the table view behind a toggle. */
export function MonthlyTrendCard({
  id,
  title,
  description,
  data,
  kind,
  series,
  format,
  extras = [],
  empty,
  className,
}: {
  id: string
  title: string
  description?: string
  data: MonthlyRow[]
  kind: "area" | "column"
  series: { key: string; label: string; slot: ChartSlot }[]
  format: ValueFormat
  /** Secondary figures for the tooltip and table. */
  extras?: { key: string; label: string; format: ValueFormat }[]
  /** Shown instead when every month is zero. */
  empty: string
  className?: string
}) {
  const hasData = data.some((row) =>
    series.some((item) => Number(row[item.key] ?? 0) > 0)
  )

  return (
    <ChartCard
      id={id}
      title={title}
      description={description}
      className={className}
      empty={hasData ? undefined : empty}
      chart={
        <MonthlyChart
          label={`${title}, ${formatMonth(data[0]?.month ?? "")} to ${formatMonth(data.at(-1)?.month ?? "")}`}
          data={data}
          kind={kind}
          series={series}
          format={format}
          extras={extras}
        />
      }
      table={
        <StatsTable
          caption={title}
          columns={[
            { header: "Month" },
            ...series.map((item) => ({ header: item.label, numeric: true })),
            ...extras.map((extra) => ({ header: extra.label, numeric: true })),
          ]}
          rows={data.map((row) => ({
            key: row.month,
            cells: [
              formatMonth(row.month),
              ...series.map((item) =>
                display(Number(row[item.key] ?? 0), format)
              ),
              ...extras.map((extra) =>
                display(Number(row[extra.key] ?? 0), extra.format)
              ),
            ],
          }))}
        />
      }
    />
  )
}

const STATUS_SLOTS: Record<keyof ListingStatusCounts, ChartSlot> = {
  live: "chart-1",
  pending: "chart-2",
  sold: "chart-3",
  rejected: "chart-4",
}

/** Listings split by status, as one bar. */
export function ListingStatusCard({
  id,
  counts,
  empty,
  className,
}: {
  id: string
  counts: ListingStatusCounts
  empty: string
  className?: string
}) {
  const total = LISTING_STATUS_PARTS.reduce(
    (sum, part) => sum + counts[part.key],
    0
  )

  return (
    <ChartCard
      id={id}
      title="Listings by status"
      description={
        total > 0
          ? `${formatNumber(total)} ${total === 1 ? "listing" : "listings"} in total`
          : undefined
      }
      className={className}
      empty={total > 0 ? undefined : empty}
      chart={
        <SegmentedBar
          label="Listings by status"
          unit={{ one: "listing", other: "listings" }}
          parts={LISTING_STATUS_PARTS.map((part) => ({
            key: part.key,
            label: part.label,
            value: counts[part.key],
            slot: STATUS_SLOTS[part.key],
          }))}
        />
      }
      table={
        <StatsTable
          caption="Listings by status"
          columns={[
            { header: "Status" },
            { header: "Listings", numeric: true },
            { header: "Share", numeric: true },
          ]}
          rows={LISTING_STATUS_PARTS.map((part) => ({
            key: part.key,
            cells: [
              part.label,
              formatNumber(counts[part.key]),
              percentOf(counts[part.key], total),
            ],
          }))}
        />
      }
    />
  )
}

/** Two cards side by side once the main column is wide enough. */
export function OverviewRow({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("grid gap-6 @4xl/main:grid-cols-2", className)}>
      {children}
    </div>
  )
}

/** Loading state for an overview: tiles, then rows of one or two cards. */
export function OverviewSkeleton({
  tiles,
  rows,
}: {
  tiles: 4 | 6
  /** Cards per row, matching the loaded layout. */
  rows: (1 | 2)[]
}) {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <StatGridSkeleton count={tiles} />
      {rows.map((cards, index) =>
        cards === 2 ? (
          <OverviewRow key={index}>
            <OverviewCardSkeleton />
            <OverviewCardSkeleton />
          </OverviewRow>
        ) : (
          <OverviewCardSkeleton key={index} />
        )
      )}
    </div>
  )
}
