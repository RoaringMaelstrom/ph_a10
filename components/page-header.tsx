import { cn } from "@/lib/utils"

/** Title block at the top of static and listing pages. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn("flex max-w-3xl flex-col gap-4", className)}>
      {eyebrow && (
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">
          {eyebrow}
        </p>
      )}
      <h1 className="text-4xl font-bold text-balance sm:text-5xl">{title}</h1>
      {description && (
        <p className="text-lg text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {children}
    </header>
  )
}
