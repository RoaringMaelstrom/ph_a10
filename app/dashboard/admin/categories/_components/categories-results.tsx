import Link from "next/link"
import { Shapes } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Button } from "@/components/ui/button"
import {
  adminCategoriesHref,
  inCategoryView,
  type AdminCategory,
  type CategoryView,
} from "@/lib/admin"
import { getAdminCategories } from "@/lib/data/admin"
import { formatNumber } from "@/lib/format"

import { CategoriesTable } from "./categories-table"
import { NewCategoryButton } from "./new-category-button"

const EMPTY_VIEW: Record<
  Exclude<CategoryView, "all">,
  { title: string; description: string }
> = {
  active: {
    title: "No categories are shown",
    description:
      "Buyers can’t browse by category and sellers can’t list anything until at least one is shown.",
  },
  hidden: {
    title: "No hidden categories",
    description:
      "Hide a category to take it off the marketplace without deleting it.",
  },
}

export async function CategoriesResults({ view }: { view: CategoryView }) {
  let categories: AdminCategory[]
  try {
    categories = await getAdminCategories()
  } catch (error) {
    console.error("[admin] could not load categories:", error)
    return (
      <ErrorState
        title="We couldn’t load the categories"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }

  if (!categories.length) {
    return (
      <EmptyState
        icon={Shapes}
        title="No categories yet"
        description="Sellers file every listing under a category, so add a few before anyone can list."
      >
        <NewCategoryButton />
      </EmptyState>
    )
  }

  const rows = categories.filter((category) => inCategoryView(view, category))

  if (!rows.length && view !== "all") {
    const empty = EMPTY_VIEW[view]
    return (
      <EmptyState
        icon={Shapes}
        title={empty.title}
        description={empty.description}
      >
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={adminCategoriesHref("all")} />}
        >
          Show all categories
        </Button>
      </EmptyState>
    )
  }

  const shown = categories.filter((category) => category.isActive).length

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {formatNumber(categories.length)}{" "}
        {categories.length === 1 ? "category" : "categories"} ·{" "}
        {formatNumber(shown)} shown, {formatNumber(categories.length - shown)}{" "}
        hidden
      </p>
      <CategoriesTable categories={rows} view={view} />
    </div>
  )
}
