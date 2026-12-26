"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { canOptimizeImage } from "@/lib/images"
import { cn } from "@/lib/utils"

/**
 * Listing photos: one large 4:3 image with previous/next buttons (and the
 * arrow keys) plus a thumbnail strip. Every photo keeps the same frame, so
 * switching never shifts the layout.
 */
export function ListingGallery({
  images,
  title,
}: {
  images: string[]
  title: string
}) {
  const [index, setIndex] = useState(0)
  const count = images.length

  if (count === 0) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-2xl border bg-muted text-muted-foreground">
        <ImageOff className="size-10" aria-hidden="true" />
        <p className="text-sm">The seller hasn’t added photos</p>
      </div>
    )
  }

  const go = (next: number) => setIndex((next + count) % count)
  const current = images[index]

  return (
    <div
      className="flex flex-col gap-3"
      role="group"
      aria-roledescription="gallery"
      aria-label={`Photos of ${title}`}
      onKeyDown={(event) => {
        if (count < 2) return
        if (event.key === "ArrowLeft") {
          event.preventDefault()
          go(index - 1)
        } else if (event.key === "ArrowRight") {
          event.preventDefault()
          go(index + 1)
        }
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-muted">
        <Image
          key={current}
          src={current}
          alt={count > 1 ? `${title}, photo ${index + 1} of ${count}` : title}
          fill
          preload={index === 0}
          sizes="(min-width: 1280px) 760px, (min-width: 1024px) 60vw, 100vw"
          unoptimized={!canOptimizeImage(current)}
          className="animate-in object-contain duration-300 fade-in"
        />

        {count > 1 && (
          <>
            <Button
              variant="secondary"
              size="icon-lg"
              className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full shadow-card"
              onClick={() => go(index - 1)}
              aria-label="Previous photo"
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="icon-lg"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full shadow-card"
              onClick={() => go(index + 1)}
              aria-label="Next photo"
            >
              <ChevronRight aria-hidden="true" />
            </Button>
            <p
              className="absolute right-3 bottom-3 rounded-full bg-foreground/70 px-2.5 py-0.5 text-xs font-medium text-background tabular-nums"
              aria-live="polite"
            >
              {index + 1} / {count}
            </p>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="grid grid-cols-5 gap-2 sm:gap-3">
          {images.map((src, thumbIndex) => (
            <li key={`${src}-${thumbIndex}`}>
              <button
                type="button"
                onClick={() => setIndex(thumbIndex)}
                aria-label={`Show photo ${thumbIndex + 1} of ${count}`}
                aria-current={thumbIndex === index ? "true" : undefined}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-xl border-2 bg-muted transition outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  thumbIndex === index
                    ? "border-primary"
                    : "border-transparent opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="120px"
                  unoptimized={!canOptimizeImage(src)}
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
