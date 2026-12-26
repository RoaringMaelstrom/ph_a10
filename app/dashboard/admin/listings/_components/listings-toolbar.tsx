"use client"

import { useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, Sparkles, UserRound, X } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ADMIN_LISTING_SORTS,
  adminListingsHref,
  type AdminListingSort,
  type AdminListingsFilters,
} from "@/lib/admin"
import type { CategorySummary } from "@/lib/listings"
import { cn } from "@/lib/utils"

const ALL_CATEGORIES = "all"

/**
 * Category, sort and "featured only" filters for the admin listings, plus a
 * removable chip when the list is narrowed to one seller.
 */
export function ListingsToolbar({
  filters,
  categories,
  sellerName,
}: {
  filters: AdminListingsFilters
  /** Null when categories couldn't load: the select is left out. */
  categories: (CategorySummary & { isActive?: boolean })[] | null
  sellerName: string | null
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function go(patch: Partial<AdminListingsFilters>) {
    startTransition(() =>
      router.push(adminListingsHref(filters, patch), { scroll: false })
    )
  }

  const categoryItems = [
    { value: ALL_CATEGORIES, label: "All categories" },
    ...(categories ?? []).map((category) => ({
      value: category.slug,
      label:
        category.isActive === false
          ? `${category.name} (hidden)`
          : category.name,
    })),
  ]
  const categoryValue =
    filters.category &&
    categoryItems.some((item) => item.value === filters.category)
      ? filters.category
      : ALL_CATEGORIES

  const chip =
    "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="More filters"
      aria-busy={isPending}
    >
      {categories && (
        <Select
          items={categoryItems}
          value={categoryValue}
          onValueChange={(value) => {
            if (!value || value === categoryValue) return
            go({ category: value === ALL_CATEGORIES ? undefined : value })
          }}
        >
          <SelectTrigger
            aria-label="Filter by category"
            className="h-9 w-full sm:w-48"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {categoryItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select
        items={ADMIN_LISTING_SORTS}
        value={filters.sort}
        onValueChange={(value) => {
          if (!value || value === filters.sort) return
          go({ sort: value as AdminListingSort })
        }}
      >
        <SelectTrigger
          aria-label="Sort listings"
          className="h-9 w-full sm:w-48"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {ADMIN_LISTING_SORTS.map((sort) => (
            <SelectItem key={sort.value} value={sort.value}>
              {sort.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <button
        type="button"
        aria-pressed={filters.featured}
        onClick={() => go({ featured: !filters.featured })}
        className={cn(
          chip,
          filters.featured
            ? "border-transparent bg-highlight text-highlight-foreground"
            : "bg-background text-muted-foreground hover:text-foreground"
        )}
      >
        <Sparkles className="size-4" aria-hidden="true" />
        Featured only
      </button>

      {filters.seller && (
        <Link
          href={adminListingsHref(filters, { seller: undefined })}
          scroll={false}
          className={cn(chip, "bg-secondary text-secondary-foreground")}
        >
          <UserRound className="size-4" aria-hidden="true" />
          <span className="max-w-48 truncate">
            {sellerName ?? "One seller"}
          </span>
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">(show every seller)</span>
        </Link>
      )}

      {isPending && (
        <Loader2
          className="size-4 animate-spin text-muted-foreground"
          aria-label="Updating"
        />
      )}
    </div>
  )
}
