import Link from "next/link"
import { ArrowRight, type LucideIcon } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"

const GRID = {
  3: "grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 @3xl/main:grid-cols-3",
  4: "grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 @5xl/main:grid-cols-4",
}

/** A row of headline figures. Children are `StatTile`s. */
export function StatGrid({
  label,
  columns = 3,
  children,
}: {
  /** Names the group for screen readers. */
  label: string
  /** Tiles per row on wide screens: 3 for six tiles, 4 for four. */
  columns?: 3 | 4
  children: React.ReactNode
}) {
  return (
    <dl aria-label={label} className={GRID[columns]}>
      {children}
    </dl>
  )
}

/** One headline figure: a label, the value and an optional note or link. */
export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  action,
}: {
  icon: LucideIcon
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  /** A shortcut to the page behind the figure. */
  action?: { href: string; label: string }
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <dd className="flex flex-1 flex-col gap-1">
        <span className="font-heading text-2xl font-bold break-words">
          {value}
        </span>
        {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
        {action && (
          <Link
            href={action.href}
            className="mt-auto inline-flex items-center gap-1 self-start pt-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {action.label}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        )}
      </dd>
    </div>
  )
}

export function StatGridSkeleton({ count }: { count: 3 | 4 | 6 }) {
  return (
    <div aria-hidden="true" className={GRID[count === 4 ? 4 : 3]}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-[8.5rem] rounded-2xl" />
      ))}
    </div>
  )
}
