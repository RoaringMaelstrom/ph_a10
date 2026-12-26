import type { Metadata } from "next"
import Link from "next/link"
import { Shapes } from "lucide-react"

import {
  CATEGORY_GRID_CLASS,
  CategoryCard,
} from "@/components/categories/category-card"
import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { getCategories } from "@/lib/data/listings"
import type { Category } from "@/lib/listings"

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Shop pre-owned electronics, furniture, vehicles, books, fashion and more. Pick a category to see what verified sellers are offering.",
}

async function CategoryGrid() {
  let categories: Category[]
  try {
    categories = await getCategories()
  } catch (error) {
    console.error("[categories] could not load categories:", error)
    return (
      <ErrorState
        title="We couldn’t load categories"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  if (categories.length === 0) {
    return (
      <EmptyState
        icon={Shapes}
        title="No categories yet"
        description="Categories will appear here once our team adds them. You can still browse every listing."
      >
        <Button nativeButton={false} render={<Link href="/listings" />}>
          Browse listings
        </Button>
      </EmptyState>
    )
  }

  return (
    <ul className={CATEGORY_GRID_CLASS}>
      {categories.map((category) => (
        <li key={category._id}>
          <CategoryCard category={category} />
        </li>
      ))}
    </ul>
  )
}

export default function CategoriesPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <PageHeader
        eyebrow="Categories"
        title="Shop by category"
        description="From phones to sofas, find pre-owned items in the category you need. Every listing is reviewed before it goes live."
      />
      <CategoryGrid />
    </main>
  )
}
