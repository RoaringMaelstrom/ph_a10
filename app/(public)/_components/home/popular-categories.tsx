import { Suspense } from "react"
import Link from "next/link"
import { Shapes } from "lucide-react"

import {
  CategoryCard,
  CategoryGridSkeleton,
} from "@/components/categories/category-card"
import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Reveal } from "@/components/motion/reveal"
import { Button } from "@/components/ui/button"
import { getCategories } from "@/lib/data/listings"
import type { Category } from "@/lib/listings"

import { HomeSection, SectionHeader } from "./section-header"
import { ViewAllLink } from "./view-all-link"

const GRID_CLASS = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
const POPULAR_COUNT = 6

export function PopularCategories() {
  return (
    <HomeSection labelledBy="categories-title" id="categories">
      <SectionHeader
        id="categories-title"
        eyebrow="Categories"
        title="Popular categories"
        description="Jump straight to what you need, from phones and laptops to sofas, bikes and books."
        action={<ViewAllLink href="/categories">All categories</ViewAllLink>}
      />
      <Suspense
        fallback={
          <CategoryGridSkeleton count={POPULAR_COUNT} className={GRID_CLASS} />
        }
      >
        <CategoryGrid />
      </Suspense>
    </HomeSection>
  )
}

/** The categories with the most live listings (ties keep the API's order). */
function mostPopular(categories: Category[]): Category[] {
  return [...categories]
    .sort((a, b) => (b.listingCount ?? 0) - (a.listingCount ?? 0))
    .slice(0, POPULAR_COUNT)
}

async function CategoryGrid() {
  let categories: Category[]
  try {
    categories = await getCategories()
  } catch (error) {
    console.error("[home] could not load categories:", error)
    return (
      <ErrorState
        headingLevel="h3"
        title="We couldn’t load categories"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  if (categories.length === 0) {
    return (
      <EmptyState
        icon={Shapes}
        headingLevel="h3"
        title="No categories yet"
        description="Categories will appear here once our team adds them. You can still browse every listing."
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/listings" />}
        >
          Browse listings
        </Button>
      </EmptyState>
    )
  }

  return (
    <ul className={GRID_CLASS}>
      {mostPopular(categories).map((category, index) => (
        <Reveal as="li" key={category._id} index={index} className="h-full">
          <CategoryCard category={category} headingLevel="h3" />
        </Reveal>
      ))}
    </ul>
  )
}
