import { CategoryGridSkeleton } from "@/components/categories/category-card"
import { Skeleton } from "@/components/ui/skeleton"

export default function CategoriesLoading() {
  return (
    <main
      className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16"
      role="status"
      aria-label="Loading categories"
    >
      <div className="flex max-w-3xl flex-col gap-4">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-12 w-80 max-w-full" />
        <Skeleton className="h-6 w-full" />
      </div>
      <CategoryGridSkeleton />
    </main>
  )
}
