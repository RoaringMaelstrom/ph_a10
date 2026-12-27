import Link from "next/link"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** Title row shared by every card on an overview. */
export function OverviewCardHeader({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: React.ReactNode
  /** A link or controls on the right. */
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
}

/** A card on an overview: lists, charts and their tables. */
export function OverviewCard({
  id,
  title,
  description,
  action,
  className,
  children,
}: {
  id: string
  title: string
  description?: React.ReactNode
  /** "See all" link to the full page. */
  action?: { href: string; label: string }
  className?: string
  children: React.ReactNode
}) {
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
        {action && (
          <Link
            href={action.href}
            className="-my-0.5 inline-flex min-h-6 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {action.label}
          </Link>
        )}
      </OverviewCardHeader>
      {children}
    </section>
  )
}

/** Placeholder text inside a card that has nothing to show yet. */
export function CardEmpty({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex flex-1 items-center justify-center rounded-xl border border-dashed px-4 py-10 text-center text-sm text-pretty text-muted-foreground">
      {children}
    </p>
  )
}

export function OverviewCardSkeleton({
  className,
  bodyClassName = "h-64",
}: {
  className?: string
  bodyClassName?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card",
        className
      )}
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-56 max-w-full" />
      </div>
      <Skeleton className={cn("w-full rounded-xl", bodyClassName)} />
    </div>
  )
}
