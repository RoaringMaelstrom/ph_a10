import Link from "next/link"
import { X } from "lucide-react"

import { getCategoriesOrNull } from "@/lib/data/listings"
import { formatPrice } from "@/lib/format"
import {
  EMPTY_FILTERS,
  conditionLabel,
  hasActiveFilters,
  listingsHref,
  type ListingFilters,
} from "@/lib/listings"

type Chip = { key: string; label: string; href: string }

/** Removable chips for each applied filter. */
export async function ActiveFilters({ filters }: { filters: ListingFilters }) {
  if (!hasActiveFilters(filters)) return null

  const chips: Chip[] = []

  if (filters.q) {
    chips.push({
      key: "q",
      label: `“${filters.q}”`,
      href: listingsHref(filters, { q: undefined }),
    })
  }

  if (filters.category) {
    const categories = await getCategoriesOrNull()
    const name =
      categories?.find((category) => category.slug === filters.category)
        ?.name ?? filters.category
    chips.push({
      key: "category",
      label: name,
      href: listingsHref(filters, { category: undefined }),
    })
  }

  const { minPrice, maxPrice } = filters
  if (minPrice !== undefined || maxPrice !== undefined) {
    const label =
      minPrice !== undefined && maxPrice !== undefined
        ? `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`
        : minPrice !== undefined
          ? `From ${formatPrice(minPrice)}`
          : `Up to ${formatPrice(maxPrice!)}`
    chips.push({
      key: "price",
      label,
      href: listingsHref(filters, {
        minPrice: undefined,
        maxPrice: undefined,
      }),
    })
  }

  for (const condition of filters.condition) {
    chips.push({
      key: `condition-${condition}`,
      label: conditionLabel(condition),
      href: listingsHref(filters, {
        condition: filters.condition.filter((item) => item !== condition),
      }),
    })
  }

  if (filters.location) {
    chips.push({
      key: "location",
      label: filters.location,
      href: listingsHref(filters, { location: undefined }),
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="sr-only">Active filters:</span>
      <ul className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => (
          <li key={chip.key}>
            <Link
              href={chip.href}
              scroll={false}
              aria-label={`Remove filter: ${chip.label}`}
              className="inline-flex h-7 max-w-64 items-center gap-1.5 rounded-full border bg-secondary pr-2 pl-3 text-sm text-secondary-foreground transition-colors outline-none hover:bg-secondary/70 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="truncate">{chip.label}</span>
              <X className="size-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={listingsHref({ ...EMPTY_FILTERS, sort: filters.sort })}
        scroll={false}
        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        Clear all
      </Link>
    </div>
  )
}
