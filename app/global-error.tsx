"use client" // Error boundaries must be Client Components

import { RotateCcw } from "lucide-react"

import "./globals.css"
import { Button } from "@/components/ui/button"

/**
 * Last-resort boundary for errors in the root layout itself. It replaces
 * the whole document, so it brings its own <html>/<body> and styles, and
 * skips the providers (theme, toasts, auth) that may be what failed.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  const digest =
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : null

  return (
    <html lang="en">
      <body className="antialiased">
        <title>Something went wrong | Bechedaw.com</title>
        <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-5 text-center">
          <p className="text-sm font-semibold tracking-wide text-destructive uppercase">
            Something went wrong
          </p>
          <h1 className="max-w-lg text-3xl font-bold text-balance">
            Bechedaw couldn’t start properly
          </h1>
          <p className="max-w-md text-muted-foreground">
            Please try again. If the problem continues, come back in a few
            minutes.
            {digest && (
              <span className="mt-3 block font-mono text-xs">
                Error code: {digest}
              </span>
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => retry()}>
              <RotateCcw data-icon="inline-start" />
              Try again
            </Button>
            {/* A full page load, since the app shell itself failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium hover:bg-muted"
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
