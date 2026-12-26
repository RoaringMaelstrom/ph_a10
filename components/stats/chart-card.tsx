"use client"

import { useState } from "react"
import { ChartColumn, Table2 } from "lucide-react"

import { cn } from "@/lib/utils"

import { CardEmpty, OverviewCardHeader } from "./overview-card"

type View = "chart" | "table"

const VIEWS: { value: View; label: string; icon: typeof ChartColumn }[] = [
  { value: "chart", label: "Chart", icon: ChartColumn },
  { value: "table", label: "Table", icon: Table2 },
]

/**
 * A chart with its table view one click away: the same figures as rows,
 * for screen readers, exact values and printing.
 */
export function ChartCard({
  id,
  title,
  description,
  chart,
  table,
  empty,
  className,
}: {
  id: string
  title: string
  description?: React.ReactNode
  chart: React.ReactNode
  table: React.ReactNode
  /** Shown instead of the chart when there's no data yet. */
  empty?: React.ReactNode
  className?: string
}) {
  const [view, setView] = useState<View>("chart")
  const headingId = `${id}-heading`

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-0 flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card",
        className
      )}
    >
      <OverviewCardHeader
        id={headingId}
        title={title}
        description={description}
      >
        {!empty && (
          <div
            role="group"
            aria-label={`Show ${title.toLowerCase()} as`}
            className="inline-flex shrink-0 rounded-lg border bg-muted/50 p-0.5"
          >
            {VIEWS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                  view === value && "bg-background text-foreground shadow-xs"
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        )}
      </OverviewCardHeader>
      {empty ? (
        <CardEmpty>{empty}</CardEmpty>
      ) : view === "chart" ? (
        chart
      ) : (
        table
      )}
    </section>
  )
}
