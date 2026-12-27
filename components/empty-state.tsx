import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Inline "nothing here" panel for lists, grids and tables. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  tone = "primary",
  headingLevel: Heading = "h2",
  className,
}: {
  icon: LucideIcon
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
  tone?: "primary" | "destructive"
  /** h3 when the panel sits inside a section that has its own h2. */
  headingLevel?: "h2" | "h3"
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card/50 px-6 py-14 text-center",
        className
      )}
    >
      <span
        className={cn(
          "flex size-14 items-center justify-center rounded-2xl",
          tone === "destructive"
            ? "bg-destructive/10 text-destructive"
            : "bg-secondary text-primary"
        )}
      >
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <div className="flex max-w-md flex-col gap-2">
        <Heading className="text-xl font-semibold text-balance">
          {title}
        </Heading>
        {description && (
          <p className="text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap justify-center gap-3">{children}</div>
      )}
    </div>
  )
}
