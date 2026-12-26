import Link from "next/link"
import { Shapes } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Button } from "@/components/ui/button"
import { getCategoriesOrNull } from "@/lib/data/listings"
import type { CategorySummary } from "@/lib/listings"
import { SELLER_HOME } from "@/lib/seller"

/**
 * Loads the categories a listing can go in. When they can't be loaded, or
 * none exist yet, the form can't be completed, so this explains why instead.
 * An edited listing keeps its own category even if an admin has hidden it.
 */
export async function CategoryGate({
  current,
  children,
}: {
  /** The edited listing's category, offered even when hidden. */
  current?: CategorySummary | null
  children: (categories: CategorySummary[]) => React.ReactNode
}) {
  const categories = await getCategoriesOrNull()

  if (categories === null) {
    return (
      <ErrorState
        title="We couldn’t load categories"
        description="The listing form needs them. Try again in a moment."
      />
    )
  }

  const active = categories.filter((category) => category.isActive !== false)
  if (active.length === 0) {
    return (
      <EmptyState
        icon={Shapes}
        title="No categories yet"
        description="Listings need a category, and our team hasn’t added any yet. Please check back soon."
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={SELLER_HOME} />}
        >
          Back to dashboard
        </Button>
      </EmptyState>
    )
  }

  const options = active.map(({ _id, name, slug }) => ({ _id, name, slug }))
  if (current && !options.some((option) => option._id === current._id)) {
    options.push({
      _id: current._id,
      name: `${current.name} (no longer offered)`,
      slug: current.slug,
    })
  }
  return children(options)
}
