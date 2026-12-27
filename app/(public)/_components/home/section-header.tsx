import { Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"

/** Eyebrow, h2 and intro shared by every home page section. */
export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  action,
  align = "start",
  animate = true,
}: {
  /** Id of the h2, for the section's aria-labelledby. */
  id: string
  eyebrow: string
  title: string
  description?: string
  /** A link shown beside the heading on wide screens (e.g. "View all"). */
  action?: React.ReactNode
  align?: "start" | "center"
  /**
   * Fade the header in on view. Turn it off inside a Suspense fallback:
   * React does not hydrate a fallback, so it would stay invisible.
   */
  animate?: boolean
}) {
  const Wrapper = animate ? Reveal : "div"
  return (
    <Wrapper
      className={cn(
        "flex flex-col gap-4",
        align === "center"
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between"
      )}
    >
      <div
        className={cn(
          "flex max-w-2xl flex-col gap-3",
          align === "center" && "items-center"
        )}
      >
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">
          {eyebrow}
        </p>
        <h2 id={id} className="text-3xl font-bold sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="text-base text-pretty text-muted-foreground sm:text-lg">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Wrapper>
  )
}

/** Outer spacing and width for a home page section. */
export function HomeSection({
  labelledBy,
  id,
  tone = "plain",
  className,
  children,
}: {
  labelledBy: string
  id?: string
  tone?: "plain" | "muted"
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "scroll-mt-20",
        tone === "muted" && "border-y bg-muted/60 dark:bg-muted/30",
        className
      )}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-16 sm:px-6 lg:py-24">
        {children}
      </div>
    </section>
  )
}
