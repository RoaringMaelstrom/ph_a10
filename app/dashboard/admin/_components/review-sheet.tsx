"use client"

import * as React from "react"
import Image from "next/image"
import { ExternalLink, FileText, ImageOff } from "lucide-react"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

/**
 * Side panel for reviewing one application or listing: scrollable body,
 * decisions pinned to the bottom. Full width on phones.
 */
export function ReviewSheet({
  open,
  onOpenChange,
  title,
  description,
  footer,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="border-b pr-12">
          <SheetTitle className="text-lg">{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
          {children}
        </div>
        {footer && (
          <SheetFooter className="border-t bg-muted/40">{footer}</SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

/** Labelled facts in a review sheet. */
export function ReviewFacts({
  items,
}: {
  items: { label: string; value: React.ReactNode; wide?: boolean }[]
}) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
      {items.map((item) => (
        <div
          key={item.label}
          className={cn("flex min-w-0 flex-col", item.wide && "col-span-2")}
        >
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd className="text-sm break-words whitespace-pre-line">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * The applicant's NID, passport or trade licence. Shows the photo with a
 * link to the full size; falls back to a plain link when it won't load.
 */
export function DocumentPreview({ src }: { src: string | null }) {
  const [broken, setBroken] = React.useState<string | null>(null)

  if (!src) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
        <FileText className="size-4 shrink-0" aria-hidden="true" />
        No document was uploaded.
      </p>
    )
  }

  return (
    <figure className="flex flex-col gap-2">
      {broken === src ? (
        <div className="flex aspect-[3/2] flex-col items-center justify-center gap-2 rounded-xl border bg-muted text-sm text-muted-foreground">
          <ImageOff className="size-6" aria-hidden="true" />
          The preview didn’t load.
        </div>
      ) : (
        <div className="relative aspect-[3/2] overflow-hidden rounded-xl border bg-muted">
          <Image
            src={src}
            alt="Identity or business document"
            fill
            sizes="(min-width: 640px) 480px, 100vw"
            className="object-contain"
            // The optimizer would keep a public copy of a private document.
            unoptimized
            onError={() => setBroken(src)}
          />
        </div>
      )}
      <figcaption>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
        >
          Open full size
          <ExternalLink className="size-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  )
}
