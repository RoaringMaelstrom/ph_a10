import type { LucideIcon } from "lucide-react"

/**
 * Minimal landing content for each role's dashboard until the analytics
 * overviews are built (Phase 7).
 */
export function OverviewPlaceholder({
  icon: Icon,
  eyebrow,
  title,
  description,
  children,
}: {
  icon: LucideIcon
  eyebrow: string
  title: string
  description: string
  /** Primary actions shown under the heading. */
  children?: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-primary">{eyebrow}</span>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="max-w-2xl text-muted-foreground">{description}</p>
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
      <div className="flex items-center gap-4 rounded-xl border bg-card p-6 shadow-card">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <p className="text-sm text-muted-foreground">
          Your stats, recent activity and shortcuts will appear here.
        </p>
      </div>
    </section>
  )
}
