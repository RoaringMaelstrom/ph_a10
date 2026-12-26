"use client" // Error boundaries must be Client Components

import { ErrorView } from "@/components/error-view"

/**
 * Fallback for errors outside the public pages (auth and dashboard
 * routes). The public route group has its own boundary that keeps the
 * navbar and footer.
 */
export default function Error(props: { error: unknown; retry: () => void }) {
  return (
    <div className="flex min-h-svh flex-col">
      <ErrorView {...props} />
    </div>
  )
}
