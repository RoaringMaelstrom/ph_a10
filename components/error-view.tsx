"use client"

import * as React from "react"
import Link from "next/link"
import { Home, RotateCcw, TriangleAlert } from "lucide-react"

import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"

/**
 * Body of the `error.tsx` boundaries. Server errors reach the browser with
 * a generic message and a `digest` (matching the server log), so only the
 * digest is shown, never the message.
 */
export function ErrorView({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  React.useEffect(() => {
    console.error(error)
  }, [error])

  const digest =
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : null

  return (
    <main className="flex w-full flex-1 flex-col">
      <StatusMessage
        icon={TriangleAlert}
        tone="destructive"
        eyebrow="Something went wrong"
        title="We couldn't load this page"
        description={
          <>
            This is on our side, not yours. Try again in a moment. If it keeps
            happening, let us know and mention the code below.
            {digest && (
              <span className="mt-3 block font-mono text-xs">
                Error code: {digest}
              </span>
            )}
          </>
        }
      >
        <Button size="lg" onClick={() => retry()}>
          <RotateCcw data-icon="inline-start" />
          Try again
        </Button>
        <Button
          size="lg"
          variant="outline"
          render={<Link href="/" />}
          nativeButton={false}
        >
          <Home data-icon="inline-start" />
          Back to home
        </Button>
      </StatusMessage>
    </main>
  )
}
