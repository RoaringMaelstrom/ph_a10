import { LogoMark } from "@/components/logo"
import { cn } from "@/lib/utils"

/** Brand loading indicator for `loading.tsx` route fallbacks. */
export function PageLoader({
  label = "Loading",
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-4 py-24",
        className
      )}
    >
      <div className="relative flex size-16 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-spin rounded-full border-4 border-muted border-t-primary motion-reduce:animate-none"
        />
        <LogoMark className="size-7 animate-pulse motion-reduce:animate-none" />
      </div>
      <p className="text-sm font-medium text-muted-foreground">{label}…</p>
    </div>
  )
}
