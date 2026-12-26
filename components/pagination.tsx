import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PageItem = number | "ellipsis-start" | "ellipsis-end"

/** 1 … 4 5 [6] 7 8 … 20, always showing the first and last page. */
function pageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  let start = Math.max(2, Math.min(page - 1, totalPages - 4))
  let end = Math.min(totalPages - 1, Math.max(page + 1, 5))
  // An ellipsis must hide at least two pages; otherwise show the page.
  if (start === 3) start = 2
  if (end === totalPages - 2) end = totalPages - 1
  const items: PageItem[] = [1]
  if (start > 2) items.push("ellipsis-start")
  for (let current = start; current <= end; current++) items.push(current)
  if (end < totalPages - 1) items.push("ellipsis-end")
  items.push(totalPages)
  return items
}

/**
 * Link-based pagination (crawlable, prefetched, works without JS).
 * Server Component: `hrefFor` is a function, so it can't cross to the client.
 */
export function Pagination({
  page,
  totalPages,
  hrefFor,
  className,
}: {
  page: number
  totalPages: number
  hrefFor: (page: number) => string
  className?: string
}) {
  if (totalPages <= 1) return null

  const hasPrevious = page > 1
  const hasNext = page < totalPages
  const stepClass = cn(buttonVariants({ variant: "outline", size: "lg" }))
  const disabledClass = "pointer-events-none opacity-50"

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-between gap-3", className)}
    >
      {hasPrevious ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={stepClass}>
          <ChevronLeft data-icon="inline-start" aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(stepClass, disabledClass)}>
          <ChevronLeft data-icon="inline-start" aria-hidden="true" />
          Previous
        </span>
      )}

      <p className="text-sm text-muted-foreground sm:hidden">
        Page {page} of {totalPages}
      </p>

      <ul className="hidden items-center gap-1 sm:flex">
        {pageItems(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <li key={item}>
              <Link
                href={hrefFor(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: item === page ? "default" : "ghost",
                    size: "icon-lg",
                  }),
                  "tabular-nums"
                )}
              >
                {item}
              </Link>
            </li>
          ) : (
            <li
              key={item}
              aria-hidden="true"
              className="flex size-9 items-center justify-center text-muted-foreground"
            >
              …
            </li>
          )
        )}
      </ul>

      {hasNext ? (
        <Link href={hrefFor(page + 1)} rel="next" className={stepClass}>
          Next
          <ChevronRight data-icon="inline-end" aria-hidden="true" />
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(stepClass, disabledClass)}>
          Next
          <ChevronRight data-icon="inline-end" aria-hidden="true" />
        </span>
      )}
    </nav>
  )
}
