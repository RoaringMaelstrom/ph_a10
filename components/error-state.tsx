import { CloudOff } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { RetryButton } from "@/components/retry-button"

/**
 * Inline "couldn't load" panel. Keeps the rest of the page usable, unlike
 * error.tsx which replaces the whole segment.
 */
export function ErrorState({
  title = "We couldn’t load this right now",
  description = "The marketplace server didn’t respond. Check your connection and try again in a moment.",
  children,
  className,
}: {
  title?: string
  description?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div role="alert" className={className}>
      <EmptyState
        icon={CloudOff}
        tone="destructive"
        title={title}
        description={description}
      >
        <RetryButton />
        {children}
      </EmptyState>
    </div>
  )
}
