import Image from "next/image"
import { ImageOff } from "lucide-react"

import { canOptimizeImage } from "@/lib/images"
import { cn } from "@/lib/utils"

/** Square listing photo for tables and cards, with a no-photo fallback. */
export function ListingThumb({
  src,
  className,
}: {
  src: string | undefined
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground",
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="64px"
          className="object-cover"
          unoptimized={!canOptimizeImage(src)}
        />
      ) : (
        <ImageOff className="size-5" aria-hidden="true" />
      )}
    </span>
  )
}
