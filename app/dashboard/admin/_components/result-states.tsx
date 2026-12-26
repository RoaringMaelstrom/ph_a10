import Link from "next/link"
import { Loader2, SearchX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"

/** A page number past the end, e.g. after rows were moderated away. */
export function PastLastPage({
  totalPages,
  firstPageHref,
}: {
  totalPages: number
  firstPageHref: string
}) {
  return (
    <EmptyState
      icon={SearchX}
      title="This page is empty"
      description={`There ${totalPages === 1 ? "is only 1 page" : `are only ${totalPages} pages`} of results here.`}
    >
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={firstPageHref} />}
      >
        Back to page 1
      </Button>
    </EmptyState>
  )
}

/** A search that matched nothing, with a way back to the full view. */
export function NoMatches({
  query,
  noun,
  clearHref,
  hint = "Check the spelling, or search by another name or email.",
}: {
  query: string
  noun: string
  clearHref: string
  hint?: string
}) {
  return (
    <EmptyState
      icon={SearchX}
      title={`No ${noun} match “${query}”`}
      description={hint}
    >
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={clearHref} />}
      >
        Clear search
      </Button>
    </EmptyState>
  )
}

/** Shown when every row on the page was just moderated away. */
export function UpdatingRows({ label }: { label: string }) {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 rounded-2xl border border-dashed py-14 text-sm text-muted-foreground"
    >
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      {label}
    </p>
  )
}
