"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Loader2, Search, X } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Search box for an admin table. Writes `q` into the current URL (keeping
 * the other filters, back to page 1), so the Server Component re-fetches.
 */
export function AdminSearch({
  id,
  label,
  placeholder,
  className,
}: {
  id: string
  label: string
  placeholder: string
  className?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = React.useTransition()
  const currentQuery = searchParams.get("q") ?? ""

  // Re-seed the box when the URL changes (back/forward, tab links).
  const [value, setValue] = React.useState(currentQuery)
  const [seededFrom, setSeededFrom] = React.useState(currentQuery)
  if (seededFrom !== currentQuery) {
    setSeededFrom(currentQuery)
    setValue(currentQuery)
  }

  function go(query: string) {
    const params = new URLSearchParams(searchParams.toString())
    const q = query.trim()
    if (q) params.set("q", q)
    else params.delete("q")
    params.delete("page")
    const qs = params.toString()
    startTransition(() =>
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    )
  }

  return (
    <form
      role="search"
      aria-label={label}
      onSubmit={(event) => {
        event.preventDefault()
        go(value)
      }}
      className={cn("relative flex w-full items-center sm:max-w-sm", className)}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      {isPending ? (
        <Loader2
          className="pointer-events-none absolute left-3 size-4 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      ) : (
        <Search
          className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
          aria-hidden="true"
        />
      )}
      <input
        id={id}
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        maxLength={100}
        className="h-10 w-full rounded-lg border border-input bg-background pr-10 pl-9 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("")
            if (currentQuery) go("")
          }}
          aria-label="Clear search"
          className="absolute right-2 flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </form>
  )
}
