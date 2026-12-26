import {
  CalendarDays,
  CircleAlert,
  RotateCcw,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import type { PaymentsSummary } from "@/lib/admin"
import { getPaymentsSummary } from "@/lib/data/admin"
import { formatNumber, formatPrice } from "@/lib/format"

function plural(count: number, one: string, other: string): string {
  return `${formatNumber(count)} ${count === 1 ? one : other}`
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon
  label: string
  value: string
  hint: string
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
        <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <dd className="flex flex-col gap-1">
        <span className="font-heading text-2xl font-bold tabular-nums">
          {value}
        </span>
        <span className="text-sm text-muted-foreground">{hint}</span>
      </dd>
    </div>
  )
}

const GRID = "grid gap-4 sm:grid-cols-2 @5xl/main:grid-cols-4"

/** Platform-wide revenue: all time, this month, refunds and failures. */
export async function TransactionsSummary() {
  let summary: PaymentsSummary
  try {
    summary = await getPaymentsSummary()
  } catch (error) {
    console.error("[admin] could not load payment totals:", error)
    return (
      <p
        role="status"
        className="flex items-center gap-2 rounded-2xl border border-dashed px-4 py-6 text-sm text-muted-foreground"
      >
        <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
        Revenue totals couldn’t load. The transactions below may still be
        available.
      </p>
    )
  }

  return (
    <dl aria-label="Revenue" className={GRID}>
      <SummaryCard
        icon={TrendingUp}
        label="Net revenue"
        value={formatPrice(summary.revenue)}
        hint={`From ${plural(summary.paidCount, "paid order", "paid orders")}`}
      />
      <SummaryCard
        icon={CalendarDays}
        label="This month"
        value={formatPrice(summary.monthRevenue)}
        hint={plural(summary.monthCount, "paid order", "paid orders")}
      />
      <SummaryCard
        icon={RotateCcw}
        label="Refunded"
        value={formatPrice(summary.refundedAmount)}
        hint={plural(summary.refundedCount, "refund", "refunds")}
      />
      <SummaryCard
        icon={CircleAlert}
        label="Failed payments"
        value={formatNumber(summary.failedCount)}
        hint="Declined or abandoned at Stripe"
      />
    </dl>
  )
}

export function TransactionsSummarySkeleton() {
  return (
    <div className={GRID} aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-[8.5rem] rounded-2xl" />
      ))}
    </div>
  )
}
