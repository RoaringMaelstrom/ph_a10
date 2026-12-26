"use client" // Error boundaries must be Client Components

import { ErrorView } from "@/components/error-view"

/** Errors on public pages render inside the public layout (navbar + footer). */
export default function PublicError(props: {
  error: unknown
  retry: () => void
}) {
  return <ErrorView {...props} />
}
