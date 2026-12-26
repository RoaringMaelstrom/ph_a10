"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Product search: submits to /listings?q=… (the browse page reads the rest
 * of its filters from the URL too). On /listings, the box mirrors the
 * current query and keeps the other filters, starting again from page 1.
 */
export function NavSearch({
  id = "site-search",
  className,
  onSubmitted,
  autoFocus,
}: {
  id?: string
  className?: string
  onSubmitted?: () => void
  autoFocus?: boolean
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const onListings = pathname === "/listings"
  const currentQuery = onListings ? (searchParams.get("q") ?? "") : ""

  // Re-seed the box when the URL query changes (back/forward, filters).
  const [value, setValue] = React.useState(currentQuery)
  const [seededFrom, setSeededFrom] = React.useState(currentQuery)
  if (seededFrom !== currentQuery) {
    setSeededFrom(currentQuery)
    setValue(currentQuery)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams(
      onListings ? searchParams.toString() : undefined
    )
    const q = value.trim()
    if (q) params.set("q", q)
    else params.delete("q")
    params.delete("page")
    const qs = params.toString()
    router.push(qs ? `/listings?${qs}` : "/listings")
    onSubmitted?.()
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("relative flex w-full items-center", className)}
    >
      <label htmlFor={id} className="sr-only">
        Search listings
      </label>
      <Search
        className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search phones, bikes, furniture…"
        autoComplete="off"
        enterKeyHint="search"
        autoFocus={autoFocus}
        maxLength={100}
        className="h-10 w-full rounded-full border border-input bg-muted/60 pr-10 pl-9 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label="Clear search"
          className="absolute right-2 flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </form>
  )
}

/** Same size as NavSearch, shown while search params load (Suspense). */
export function NavSearchFallback({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-10 w-full rounded-full border border-input bg-muted/60",
        className
      )}
    />
  )
}
