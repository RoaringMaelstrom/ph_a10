import Image from "next/image"

import { CategoryIcon } from "@/components/categories/category-icon"
import { canOptimizeImage } from "@/lib/images"
import { cn } from "@/lib/utils"

/** Category picture for admin rows, or its icon when it has none. */
export function CategoryThumb({
  slug,
  image,
  className,
}: {
  slug: string
  image: string | null
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary text-primary",
        className
      )}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="48px"
          className="object-cover"
          unoptimized={!canOptimizeImage(image)}
        />
      ) : (
        <CategoryIcon slug={slug} className="size-6" strokeWidth={1.75} />
      )}
    </span>
  )
}
