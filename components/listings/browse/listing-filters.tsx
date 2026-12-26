"use client"

import { useId, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Loader2, MapPin, Search, Tag } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  DEFAULT_SCOPE,
  EMPTY_FILTERS,
  LISTING_CONDITIONS,
  POPULAR_LOCATIONS,
  PRICE_LIMIT,
  hasActiveFilters,
  listingsHref,
  type BrowseScope,
  type CategorySummary,
  type ListingCondition,
  type ListingFilters as Filters,
} from "@/lib/listings"
import { cn } from "@/lib/utils"

/**
 * Browse-page filter panel. The URL is the only source of truth: every
 * change navigates to a new URL (under `scope.basePath`) and the Server
 * Component re-queries the API. On a category page the category is locked
 * and the section links out to the full browse page instead. Category and condition apply on click; keyword,
 * price and location apply on Enter or their arrow button.
 *
 * Rendered twice (desktop sidebar + mobile sheet), so ids come from useId.
 * On desktop the chip row above the results has "Clear all"; the sheet
 * covers those chips, so it gets its own.
 */
export function ListingFilters({
  filters,
  categories,
  categoriesUnavailable = false,
  inSheet = false,
  scope = DEFAULT_SCOPE,
}: {
  filters: Filters
  categories: CategorySummary[]
  categoriesUnavailable?: boolean
  inSheet?: boolean
  scope?: BrowseScope
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const id = useId()

  function navigate(href: string) {
    startTransition(() => router.push(href, { scroll: false }))
  }

  function apply(patch: Partial<Filters>) {
    navigate(listingsHref(filters, patch, scope.basePath))
  }

  function toggleCondition(value: ListingCondition, checked: boolean) {
    const selected = new Set(filters.condition)
    if (checked) selected.add(value)
    else selected.delete(value)
    apply({
      condition: LISTING_CONDITIONS.map((item) => item.value).filter((item) =>
        selected.has(item)
      ),
    })
  }

  return (
    <div className="flex flex-col gap-6" aria-busy={isPending}>
      <div
        className={cn(
          "flex min-h-7 items-center gap-3",
          inSheet ? "justify-end" : "justify-between"
        )}
      >
        <h2
          className={cn(
            "flex items-center gap-2 text-lg font-semibold",
            inSheet && "sr-only"
          )}
        >
          Filters
        </h2>
        <div className="flex items-center gap-2">
          {isPending && (
            <Loader2
              className="size-4 animate-spin text-muted-foreground"
              aria-label="Updating results"
            />
          )}
          {inSheet && hasActiveFilters(filters) && (
            <Button
              variant="link"
              size="sm"
              className="px-0"
              onClick={() =>
                navigate(
                  listingsHref(
                    { ...EMPTY_FILTERS, sort: filters.sort },
                    {},
                    scope.basePath
                  )
                )
              }
            >
              Clear all
            </Button>
          )}
        </div>
      </div>

      <TextFilter
        key={`q:${filters.q ?? ""}`}
        id={`${id}-q`}
        label="Keyword"
        icon={Search}
        placeholder="Title or description"
        initialValue={filters.q ?? ""}
        onApply={(q) => apply({ q })}
      />

      <FilterSection title="Category">
        {scope.category ? (
          <div className="flex flex-col gap-2 px-2">
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <Tag className="size-4" aria-hidden="true" />
              {scope.category.name}
            </p>
            <Link
              href={listingsHref(filters)}
              className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Search all categories
            </Link>
          </div>
        ) : categoriesUnavailable ? (
          <p className="text-sm text-muted-foreground">
            Categories are unavailable right now.
          </p>
        ) : (
          <RadioGroup
            aria-label="Category"
            value={filters.category ?? ""}
            onValueChange={(value) =>
              apply({ category: (value as string) || undefined })
            }
            className="gap-1"
          >
            {[
              { _id: "all", name: "All categories", slug: "" },
              ...categories,
            ].map((category) => (
              <label
                key={category._id}
                className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted has-data-checked:font-medium has-data-checked:text-primary"
              >
                <RadioGroupItem value={category.slug} />
                {category.name}
              </label>
            ))}
          </RadioGroup>
        )}
      </FilterSection>

      <PriceFilter
        key={`price:${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`}
        id={`${id}-price`}
        initialMin={filters.minPrice}
        initialMax={filters.maxPrice}
        onApply={(minPrice, maxPrice) => apply({ minPrice, maxPrice })}
      />

      <FilterSection title="Condition">
        <div className="flex flex-col gap-1">
          {LISTING_CONDITIONS.map((condition) => (
            <label
              key={condition.value}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted has-data-checked:font-medium"
            >
              <Checkbox
                checked={filters.condition.includes(condition.value)}
                onCheckedChange={(checked) =>
                  toggleCondition(condition.value, checked)
                }
              />
              {condition.label}
            </label>
          ))}
        </div>
      </FilterSection>

      <TextFilter
        key={`location:${filters.location ?? ""}`}
        id={`${id}-location`}
        label="Location"
        icon={MapPin}
        placeholder="e.g. Dhaka"
        initialValue={filters.location ?? ""}
        suggestions={POPULAR_LOCATIONS}
        onApply={(location) => apply({ location })}
      />
    </div>
  )
}

function FilterSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2.5 border-t pt-5">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  )
}

/** Free-text filter: applies on Enter or the arrow button. */
function TextFilter({
  id,
  label,
  icon: Icon,
  placeholder,
  initialValue,
  suggestions,
  onApply,
}: {
  id: string
  label: string
  icon: typeof Search
  placeholder: string
  initialValue: string
  suggestions?: readonly string[]
  onApply: (value: string | undefined) => void
}) {
  const [value, setValue] = useState(initialValue)
  const listId = suggestions ? `${id}-suggestions` : undefined

  return (
    <form
      className="flex flex-col gap-2.5 border-t pt-5"
      onSubmit={(event) => {
        event.preventDefault()
        onApply(value.trim() || undefined)
      }}
    >
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className="relative flex items-center">
        <Icon
          className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id={id}
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          maxLength={100}
          autoComplete="off"
          enterKeyHint="search"
          list={listId}
          className="h-9 pr-10 pl-8 [&::-webkit-search-cancel-button]:hidden"
        />
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          className="absolute right-1"
          aria-label={`Apply ${label.toLowerCase()}`}
        >
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
      {suggestions && (
        <datalist id={listId}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
    </form>
  )
}

function toPrice(value: string): number | undefined {
  return value === "" ? undefined : Number(value)
}

/** Min/max price in whole Taka. Digits only; min must not exceed max. */
function PriceFilter({
  id,
  initialMin,
  initialMax,
  onApply,
}: {
  id: string
  initialMin?: number
  initialMax?: number
  onApply: (min: number | undefined, max: number | undefined) => void
}) {
  const [min, setMin] = useState(initialMin?.toString() ?? "")
  const [max, setMax] = useState(initialMax?.toString() ?? "")
  const [error, setError] = useState<string | null>(null)
  const errorId = `${id}-error`

  function digitsOnly(value: string) {
    return value
      .replace(/\D/g, "")
      .replace(/^0+(?=\d)/, "")
      .slice(0, 9)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const minPrice = toPrice(min)
    const maxPrice = toPrice(max)
    if ((minPrice ?? 0) > PRICE_LIMIT || (maxPrice ?? 0) > PRICE_LIMIT) {
      setError("That price is too high.")
      return
    }
    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      setError("Min price can’t be more than max price.")
      return
    }
    setError(null)
    onApply(minPrice, maxPrice)
  }

  const inputClass = "h-9 pl-6 tabular-nums"

  return (
    <form
      className="flex flex-col gap-2.5 border-t pt-5"
      onSubmit={handleSubmit}
      aria-labelledby={`${id}-label`}
    >
      <h3 id={`${id}-label`} className="text-sm font-semibold">
        Price range (৳)
      </h3>
      <div className="flex items-center gap-2">
        <PriceInput
          id={`${id}-min`}
          label="Minimum price"
          placeholder="Min"
          value={min}
          onChange={(value) => {
            setMin(digitsOnly(value))
            setError(null)
          }}
          invalid={Boolean(error)}
          errorId={errorId}
          className={inputClass}
        />
        <span className="text-muted-foreground" aria-hidden="true">
          –
        </span>
        <PriceInput
          id={`${id}-max`}
          label="Maximum price"
          placeholder="Max"
          value={max}
          onChange={(value) => {
            setMax(digitsOnly(value))
            setError(null)
          }}
          invalid={Boolean(error)}
          errorId={errorId}
          className={inputClass}
        />
        <Button
          type="submit"
          variant="secondary"
          size="icon-lg"
          className="shrink-0"
          aria-label="Apply price range"
        >
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  )
}

function PriceInput({
  id,
  label,
  placeholder,
  value,
  onChange,
  invalid,
  errorId,
  className,
}: {
  id: string
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  invalid: boolean
  errorId: string
  className?: string
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <span
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground"
        aria-hidden="true"
      >
        ৳
      </span>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={className}
      />
    </div>
  )
}
