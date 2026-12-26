import type { Metadata } from "next"
import Link from "next/link"
import { Home, Search, SearchX } from "lucide-react"

import { SiteShell } from "@/components/layout/site-shell"
import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Page not found",
}

/**
 * 404 for unmatched URLs and `notFound()` calls. It renders outside the
 * public route group, so it brings its own navbar and footer.
 */
export default function NotFound() {
  return (
    <SiteShell>
      <main className="flex w-full flex-1 flex-col">
        <StatusMessage
          icon={SearchX}
          eyebrow="404 · Page not found"
          title="This page has moved on"
          description="Like a good deal, it's gone. The link may be broken, or the page may have been removed. Try browsing the latest listings instead."
        >
          <Button
            size="lg"
            render={<Link href="/listings" />}
            nativeButton={false}
          >
            <Search data-icon="inline-start" />
            Browse listings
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
    </SiteShell>
  )
}
