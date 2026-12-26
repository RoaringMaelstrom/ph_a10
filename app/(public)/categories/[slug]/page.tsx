import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { CategoryIcon } from "@/components/categories/category-icon"
import { ErrorState } from "@/components/error-state"
import { BrowseListings } from "@/components/listings/browse/browse-listings"
import { getCategory } from "@/lib/data/listings"
import { formatNumber } from "@/lib/format"
import {
  categoryScope,
  parseListingFilters,
  type Category,
} from "@/lib/listings"

export async function generateMetadata({
  params,
}: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const { slug } = await params
  let category: Category | null
  try {
    category = await getCategory(slug)
  } catch {
    return { title: "Category" }
  }
  if (!category) return { title: "Category not found" }

  return {
    title: `${category.name} for sale`,
    description:
      category.description ??
      `Pre-owned ${category.name.toLowerCase()} from verified sellers across Bangladesh.`,
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<"/categories/[slug]">) {
  const { slug } = await params

  let category: Category | null
  try {
    category = await getCategory(slug)
  } catch (error) {
    console.error("[categories] could not load category:", error)
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/categories" },
            { label: "Category" },
          ]}
        />
        <ErrorState
          title="We couldn’t load this category"
          description="The marketplace server didn’t respond. Try again in a moment."
        />
      </main>
    )
  }
  if (!category) notFound()

  // The category comes from the path; a stray ?category= is ignored.
  const filters = {
    ...parseListingFilters(await searchParams),
    category: undefined,
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <div className="flex flex-col gap-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/categories" },
            { label: category.name },
          ]}
        />
        <header className="flex items-start gap-5">
          <span className="hidden size-16 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary sm:flex">
            <CategoryIcon slug={category.slug} className="size-8" />
          </span>
          <div className="flex max-w-3xl flex-col gap-3">
            <h1 className="text-4xl font-bold text-balance sm:text-5xl">
              {category.name}
            </h1>
            <p className="text-lg text-pretty text-muted-foreground">
              {category.description ??
                `Pre-owned ${category.name.toLowerCase()} from verified sellers.`}
              {category.listingCount !== undefined &&
                category.listingCount > 0 && (
                  <>
                    {" "}
                    {formatNumber(category.listingCount)}{" "}
                    {category.listingCount === 1 ? "listing" : "listings"}{" "}
                    available.
                  </>
                )}
            </p>
          </div>
        </header>
      </div>
      <BrowseListings filters={filters} scope={categoryScope(category)} />
    </main>
  )
}
