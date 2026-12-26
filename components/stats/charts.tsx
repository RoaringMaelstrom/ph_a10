"use client"

import Link from "next/link"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { formatNumber, formatPrice } from "@/lib/format"
import { formatAxisNumber, formatMonth, percentOf } from "@/lib/stats"
import { cn } from "@/lib/utils"

/**
 * Overview charts. Colours are the theme's categorical slots, used in
 * their fixed order (`--chart-1` first); text always uses text colours.
 */

export type ValueFormat = "price" | "number"
export type ChartSlot = "chart-1" | "chart-2" | "chart-3" | "chart-4"

function formatValue(value: number, format: ValueFormat): string {
  return format === "price" ? formatPrice(value) : formatNumber(value)
}

// ------------------------------------------------------- Monthly trends

export type MonthlyRow = { month: string } & Record<string, number | string>

type Series = { key: string; label: string; slot: ChartSlot }

/** A secondary figure for the tooltip, such as orders under revenue. */
type Extra = { key: string; label: string; format: ValueFormat }

function MonthlyTooltip({
  row,
  series,
  format,
  extras,
}: {
  row: MonthlyRow
  series: Series[]
  format: ValueFormat
  extras: Extra[]
}) {
  return (
    <div className="grid min-w-36 gap-1.5 rounded-lg border bg-background px-3 py-2 text-xs shadow-lg">
      <p className="text-muted-foreground">{formatMonth(row.month)}</p>
      {series.map((item) => (
        <p key={item.key} className="flex items-center gap-2">
          {series.length > 1 && (
            <span
              className="size-2.5 shrink-0 rounded-[2px]"
              style={{ backgroundColor: `var(--${item.slot})` }}
              aria-hidden="true"
            />
          )}
          {series.length > 1 && (
            <span className="text-muted-foreground">{item.label}</span>
          )}
          <span className="ml-auto text-sm font-semibold text-foreground">
            {formatValue(Number(row[item.key] ?? 0), format)}
          </span>
        </p>
      ))}
      {extras.map((extra) => (
        <p key={extra.key} className="flex justify-between gap-3">
          <span className="text-muted-foreground">{extra.label}</span>
          <span className="font-medium text-foreground">
            {formatValue(Number(row[extra.key] ?? 0), extra.format)}
          </span>
        </p>
      ))}
    </div>
  )
}

/**
 * Twelve months on one axis: an area for a running amount such as
 * revenue, columns for counts. One measure per chart, never two scales.
 */
export function MonthlyChart({
  label,
  data,
  kind,
  series,
  format,
  extras = [],
}: {
  /** The chart's accessible name. */
  label: string
  data: MonthlyRow[]
  kind: "area" | "column"
  series: Series[]
  format: ValueFormat
  extras?: Extra[]
}) {
  const config: ChartConfig = Object.fromEntries(
    series.map((item) => [
      item.key,
      { label: item.label, color: `var(--${item.slot})` },
    ])
  )
  const max = Math.max(
    0,
    ...data.flatMap((row) => series.map((item) => Number(row[item.key] ?? 0)))
  )
  const tick = (value: number) =>
    `${format === "price" ? "৳" : ""}${formatAxisNumber(value, max)}`

  const axes = (
    <>
      <CartesianGrid vertical={false} stroke="var(--border)" />
      <XAxis
        dataKey="month"
        tickLine={false}
        axisLine={false}
        tickMargin={8}
        minTickGap={12}
        interval="preserveStartEnd"
        tickFormatter={(month: string) => formatMonth(month, "short")}
      />
      <YAxis
        width="auto"
        tickLine={false}
        axisLine={false}
        tickMargin={4}
        tickCount={4}
        allowDecimals={false}
        domain={[0, max > 0 ? "auto" : 4]}
        tickFormatter={tick}
      />
      <ChartTooltip
        cursor={
          kind === "area"
            ? { stroke: "var(--muted-foreground)", strokeWidth: 1 }
            : { fill: "var(--muted)", opacity: 0.6 }
        }
        content={({ active, payload }) => {
          const row = payload?.[0]?.payload as MonthlyRow | undefined
          if (!active || !row) return null
          return (
            <MonthlyTooltip
              row={row}
              series={series}
              format={format}
              extras={extras}
            />
          )
        }}
      />
    </>
  )

  return (
    <div className="flex flex-col gap-3">
      <ChartContainer config={config} className="aspect-auto h-60 w-full">
        {kind === "area" ? (
          <AreaChart
            data={data}
            title={label}
            margin={{ top: 8, right: 8, left: 0 }}
          >
            {axes}
            {series.map((item) => (
              <Area
                key={item.key}
                dataKey={item.key}
                type="linear"
                stroke={`var(--color-${item.key})`}
                strokeWidth={2}
                fill={`var(--color-${item.key})`}
                fillOpacity={0.1}
                activeDot={{
                  r: 4,
                  fill: `var(--color-${item.key})`,
                  stroke: "var(--card)",
                  strokeWidth: 2,
                }}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        ) : (
          <BarChart
            data={data}
            title={label}
            margin={{ top: 8, right: 8, left: 0 }}
            barGap={2}
          >
            {axes}
            {series.map((item) => (
              <Bar
                key={item.key}
                dataKey={item.key}
                fill={`var(--color-${item.key})`}
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        )}
      </ChartContainer>
      {series.length > 1 && (
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {series.map((item) => (
            <li key={item.key} className="flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[2px]"
                style={{ backgroundColor: `var(--${item.slot})` }}
                aria-hidden="true"
              />
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// --------------------------------------------------------- Ranked bars

export type RankedRow = {
  id: string
  label: string
  /** A second line under the name, e.g. the shop name. */
  sublabel?: string | null
  href?: string
  value: number
  /** A second figure, shown in the tooltip. */
  detail?: string
}

/**
 * Largest first, one hue, the figure at each bar's tip. Bars share one
 * baseline, so close values are easier to compare than in a pie.
 */
export function RankedBars({
  rows,
  format,
}: {
  rows: RankedRow[]
  format: ValueFormat
}) {
  const max = Math.max(1, ...rows.map((row) => row.value))

  return (
    <ol className="flex flex-col gap-4">
      {rows.map((row) => {
        const value = formatValue(row.value, format)
        return (
          <li key={row.id} className="flex flex-col gap-1.5">
            <div className="flex min-w-0 items-baseline gap-2 text-sm">
              {row.href ? (
                <Link
                  href={row.href}
                  className="truncate font-medium underline-offset-4 hover:underline"
                >
                  {row.label}
                </Link>
              ) : (
                <span className="truncate font-medium">{row.label}</span>
              )}
              {row.sublabel && (
                <span className="truncate text-xs text-muted-foreground">
                  {row.sublabel}
                </span>
              )}
            </div>
            <Tooltip>
              <TooltipTrigger
                render={<div />}
                className="flex items-center gap-2"
              >
                <span
                  className="h-5 rounded-r-[4px] bg-chart-1"
                  style={{
                    width: `max(2px, calc((100% - 6.5rem) * ${row.value / max}))`,
                  }}
                  aria-hidden="true"
                />
                <span className="shrink-0 text-sm font-semibold">{value}</span>
              </TooltipTrigger>
              <TooltipContent side="top" className="flex-col items-start">
                <span className="font-semibold">{row.label}</span>
                <span>
                  {value}
                  {row.detail && ` · ${row.detail}`}
                </span>
              </TooltipContent>
            </Tooltip>
          </li>
        )
      })}
    </ol>
  )
}

// -------------------------------------------------------- Segmented bar

export type SegmentPart = {
  key: string
  label: string
  value: number
  slot: ChartSlot
}

/** Label ink on each fill, chosen by the fill's lightness. */
const INK: Record<ChartSlot, string> = {
  "chart-1": "text-neutral-950",
  "chart-2": "text-neutral-950",
  "chart-3": "text-white dark:text-neutral-950",
  "chart-4": "text-neutral-950",
}

/** Narrower blocks than this share of the bar don't print a label. */
const MIN_LABELLED_SHARE = 0.12

/**
 * One whole split into a few parts: blocks proportional to the counts,
 * the share printed where it fits, a legend of names and counts underneath.
 */
export function SegmentedBar({
  label,
  parts,
  unit,
}: {
  /** The bar's accessible name, e.g. "Listings by status". */
  label: string
  parts: SegmentPart[]
  /** Noun for the tooltip, singular and plural: "1 listing", "42 listings". */
  unit: { one: string; other: string }
}) {
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  const shown = parts.filter((part) => part.value > 0)

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label={label} className="flex h-7 w-full gap-0.5">
        {shown.map((part) => {
          const share = percentOf(part.value, total)
          const count = `${formatNumber(part.value)} ${part.value === 1 ? unit.one : unit.other}`
          return (
            <Tooltip key={part.key}>
              <TooltipTrigger
                render={<div />}
                role="img"
                tabIndex={0}
                aria-label={`${part.label}: ${count}, ${share}`}
                className={cn(
                  "flex min-w-0.5 items-center overflow-visible rounded-[4px] px-2 text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  INK[part.slot]
                )}
                style={{
                  flexGrow: part.value,
                  flexBasis: 0,
                  backgroundColor: `var(--${part.slot})`,
                }}
              >
                {part.value / total >= MIN_LABELLED_SHARE && (
                  <span aria-hidden="true">{share}</span>
                )}
              </TooltipTrigger>
              <TooltipContent side="top" className="flex-col items-start">
                <span className="font-semibold">{part.label}</span>
                <span>
                  {count} · {share}
                </span>
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
        {parts.map((part) => (
          <li key={part.key} className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-[2px]"
              style={{ backgroundColor: `var(--${part.slot})` }}
              aria-hidden="true"
            />
            {part.label}
            <span className="font-medium text-foreground">
              {formatNumber(part.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
