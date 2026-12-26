"use client"

import { useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ADMIN_PAYMENT_FILTERS,
  adminOrdersHref,
  type AdminOrdersFilters,
  type AdminPaymentFilter,
} from "@/lib/admin"

/**
 * A complete day from a date input. While someone types the year, browsers
 * report partial years (0002, 0020, 0202…): those are ignored until the
 * year is plausible, so the list doesn't reload on every keystroke.
 */
function completeDay(value: string): string | null {
  const match = /^(\d{4})-\d{2}-\d{2}$/.exec(value)
  return match && Number(match[1]) >= 2000 ? value : null
}

function DateFilter({
  id,
  label,
  value,
  min,
  max,
  onCommit,
}: {
  id: string
  label: string
  value: string | undefined
  min?: string
  max?: string
  onCommit: (day: string | undefined) => void
}) {
  function commit(raw: string) {
    if (!raw) {
      if (value) onCommit(undefined)
      return
    }
    const day = completeDay(raw)
    if (day && day !== value) onCommit(day)
  }

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor={id}
        className="text-sm font-medium whitespace-nowrap text-muted-foreground"
      >
        {label}
      </label>
      <Input
        // Remount when the URL changes (back/forward, Clear dates).
        key={value ?? ""}
        id={id}
        type="date"
        defaultValue={value}
        min={min}
        max={max}
        onChange={(event) => commit(event.target.value)}
        onBlur={(event) => commit(event.target.value)}
        className="h-9 w-40"
      />
    </div>
  )
}

/** Payment status and placed-on date range for the admin orders. */
export function OrdersToolbar({ filters }: { filters: AdminOrdersFilters }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function go(patch: Partial<AdminOrdersFilters>) {
    startTransition(() =>
      router.push(adminOrdersHref(filters, patch), { scroll: false })
    )
  }

  const narrowed =
    filters.payment !== "all" || Boolean(filters.from || filters.to)

  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-2"
      role="group"
      aria-label="More filters"
      aria-busy={isPending}
    >
      <Select
        items={ADMIN_PAYMENT_FILTERS}
        value={filters.payment}
        onValueChange={(value) => {
          if (!value || value === filters.payment) return
          go({ payment: value as AdminPaymentFilter })
        }}
      >
        <SelectTrigger
          aria-label="Filter by payment status"
          className="h-9 w-full sm:w-44"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {ADMIN_PAYMENT_FILTERS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <DateFilter
          id="orders-from"
          label="From"
          value={filters.from}
          max={filters.to}
          onCommit={(from) => go({ from })}
        />
        <DateFilter
          id="orders-to"
          label="To"
          value={filters.to}
          min={filters.from}
          onCommit={(to) => go({ to })}
        />
      </div>

      {narrowed && (
        <Link
          href={adminOrdersHref(filters, {
            payment: "all",
            from: undefined,
            to: undefined,
          })}
          scroll={false}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden="true" />
          Clear filters
        </Link>
      )}

      {isPending && (
        <Loader2
          className="size-4 animate-spin text-muted-foreground"
          aria-label="Updating"
        />
      )}
    </div>
  )
}
