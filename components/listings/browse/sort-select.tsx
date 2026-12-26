"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DEFAULT_SCOPE,
  LISTING_SORTS,
  listingsHref,
  type BrowseScope,
  type ListingFilters,
  type ListingSort,
} from "@/lib/listings"

export function SortSelect({
  filters,
  scope = DEFAULT_SCOPE,
}: {
  filters: ListingFilters
  scope?: BrowseScope
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <div className="flex items-center gap-2" aria-busy={isPending}>
      <label
        htmlFor="listing-sort"
        className="hidden text-sm whitespace-nowrap text-muted-foreground sm:block"
      >
        Sort by
      </label>
      <Select
        items={LISTING_SORTS}
        value={filters.sort}
        onValueChange={(value) => {
          if (!value || value === filters.sort) return
          startTransition(() =>
            router.push(
              listingsHref(
                filters,
                { sort: value as ListingSort },
                scope.basePath
              ),
              { scroll: false }
            )
          )
        }}
      >
        <SelectTrigger
          id="listing-sort"
          aria-label="Sort listings"
          className="h-9 w-44"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="end">
          {LISTING_SORTS.map((sort) => (
            <SelectItem key={sort.value} value={sort.value}>
              {sort.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
