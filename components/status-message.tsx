import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Centered icon + heading + text + actions, for 404/error/empty screens. */
export function StatusMessage({
  icon: Icon,
  eyebrow,
  title,
  description,
  children,
  tone = "primary",
  className,
}: {
  icon: LucideIcon
  eyebrow?: string
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
  tone?: "primary" | "destructive"
  className?: string
}) {
  return (
    <div
      className={cn(
        "mx-auto flex max-w-lg flex-1 flex-col items-center justify-center gap-6 px-5 py-16 text-center",
        className
      )}
    >
      <span
        className={cn(
          "flex size-16 items-center justify-center rounded-2xl",
          tone === "destructive"
            ? "bg-destructive/10 text-destructive"
            : "bg-secondary text-primary"
        )}
      >
        <Icon className="size-8" aria-hidden="true" />
      </span>

      <div className="flex flex-col gap-3">
        {eyebrow && (
          <p
            className={cn(
              "text-sm font-semibold tracking-wide uppercase",
              tone === "destructive" ? "text-destructive" : "text-primary"
            )}
          >
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-bold text-balance sm:text-4xl">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>

      {children && (
        <div className="flex flex-wrap justify-center gap-3">{children}</div>
      )}
    </div>
  )
}
