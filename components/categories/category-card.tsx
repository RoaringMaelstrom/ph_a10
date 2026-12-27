import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { formatNumber } from "@/lib/format"
import { canOptimizeImage } from "@/lib/images"
import { categoryPath, type Category } from "@/lib/listings"

import { CategoryIcon } from "./category-icon"

export const CATEGORY_GRID_CLASS =
  "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"

function countLabel(count: number | undefined): string | null {
  if (count === undefined) return null
  if (count === 0) return "No listings yet"
  return `${formatNumber(count)} ${count === 1 ? "listing" : "listings"}`
}

/**
 * Category tile. Cards in a row share one height; the text area flexes.
 * `headingLevel` keeps the outline right under a page's section headings.
 */
export function CategoryCard({
  category,
  headingLevel: Heading = "h2",
}: {
  category: Category
  headingLevel?: "h2" | "h3"
}) {
  const count = countLabel(category.listingCount)

  return (
    <Link
      href={categoryPath(category.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition outline-none hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-secondary">
        {category.image ? (
          <Image
            src={category.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            unoptimized={!canOptimizeImage(category.image)}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <CategoryIcon
            slug={category.slug}
            className="size-14 text-primary transition-transform duration-300 group-hover:scale-110"
            strokeWidth={1.5}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <Heading className="text-lg font-semibold">{category.name}</Heading>
        {category.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {category.description}
          </p>
        )}
        <p className="mt-auto flex items-center justify-between gap-2 pt-2 text-sm font-medium">
          <span className="text-muted-foreground">{count}</span>
          <span className="inline-flex items-center gap-1 text-primary">
            Browse
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </p>
      </div>
    </Link>
  )
}

export function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border bg-card">
      <Skeleton className="aspect-[16/9] rounded-none" />
      <div className="flex flex-col gap-2 p-5">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-1/3" />
      </div>
    </div>
  )
}

export function CategoryGridSkeleton({
  count = 8,
  className = CATEGORY_GRID_CLASS,
}: {
  count?: number
  className?: string
}) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <CategoryCardSkeleton key={index} />
      ))}
    </div>
  )
}
