"use client"

import * as React from "react"
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { getErrorMessage } from "@/lib/api"
import { uploadImage } from "@/lib/upload"
import { cn } from "@/lib/utils"
import {
  checkImageFile,
  fileProblem,
  formatBytes,
  IMAGE_ACCEPT,
} from "@/lib/validations/image"
import type { ListingImageItem } from "@/lib/validations/listing"

type Update = (items: ListingImageItem[]) => ListingImageItem[]

type ImageUploaderProps = {
  id?: string
  value: ListingImageItem[]
  /**
   * Receives an updater rather than a value: uploads finish at different
   * times, so each one must apply its change to the latest list.
   */
  onChange: (update: Update) => void
  /** Called with one message when picked files are skipped. */
  onReject?: (message: string) => void
  maxFiles: number
  maxBytes: number
  invalid?: boolean
  disabled?: boolean
  describedBy?: string
}

let keySeed = 0
const nextKey = () => `img-${Date.now().toString(36)}-${keySeed++}`

/**
 * Listing photo picker. Each photo uploads to Cloudinary as soon as it is
 * picked (signed upload, lib/upload.ts), so submitting the form only sends
 * URLs. The first photo is the cover shown on cards.
 */
export function ImageUploader({
  id,
  value,
  onChange,
  onReject,
  maxFiles,
  maxBytes,
  invalid,
  disabled,
  describedBy,
}: ImageUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)
  // Blob URLs created here, freed when a tile goes away or on unmount.
  const previews = React.useRef(new Set<string>())

  React.useEffect(() => {
    const created = previews.current
    return () => {
      created.forEach((url) => URL.revokeObjectURL(url))
      created.clear()
    }
  }, [])

  const remaining = maxFiles - value.length
  const full = remaining <= 0

  function patch(key: string, changes: Partial<ListingImageItem>) {
    onChange((items) =>
      items.map((item) => (item.key === key ? { ...item, ...changes } : item))
    )
  }

  async function upload(key: string, file: File) {
    patch(key, { status: "uploading", error: undefined })
    try {
      const { url } = await uploadImage(file, "listings")
      patch(key, { status: "done", url })
    } catch (error) {
      patch(key, { status: "error", error: getErrorMessage(error) })
    }
  }

  function addFiles(files: FileList | null) {
    // Copy first: clearing the input empties its live FileList.
    const picked = files ? Array.from(files) : []
    // Reset so picking the same file again still fires onChange.
    if (inputRef.current) inputRef.current.value = ""
    if (picked.length === 0 || disabled) return

    const accepted: File[] = []
    const problems: string[] = []
    for (const file of picked) {
      const problem = checkImageFile(file, maxBytes)
      if (problem) problems.push(fileProblem(file.name, problem))
      else accepted.push(file)
    }

    const room = Math.max(0, maxFiles - value.length)
    if (accepted.length > room) {
      problems.push(
        room === 0
          ? `You already have ${maxFiles} photos. Remove one to add another.`
          : `Only ${room} more ${room === 1 ? "photo fits" : "photos fit"}, so ${accepted.length - room} ${accepted.length - room === 1 ? "was" : "were"} skipped.`
      )
    }
    if (problems.length > 0) onReject?.(problems.join(" "))

    const added = accepted.slice(0, room).map((file) => {
      const preview = URL.createObjectURL(file)
      previews.current.add(preview)
      return {
        key: nextKey(),
        status: "uploading",
        preview,
        file,
      } satisfies ListingImageItem
    })
    if (added.length === 0) return

    onChange((items) => [...items, ...added])
    for (const item of added) void upload(item.key, item.file)
  }

  function remove(item: ListingImageItem) {
    if (item.preview) {
      URL.revokeObjectURL(item.preview)
      previews.current.delete(item.preview)
    }
    onChange((items) => items.filter((other) => other.key !== item.key))
  }

  function makeCover(key: string) {
    onChange((items) => {
      const index = items.findIndex((item) => item.key === key)
      if (index <= 0) return items
      return [items[index], ...items.slice(0, index), ...items.slice(index + 1)]
    })
  }

  const doneCount = value.filter((item) => item.status === "done").length
  const uploadingCount = value.filter(
    (item) => item.status === "uploading"
  ).length

  return (
    <div className="flex flex-col gap-3">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((item, index) => (
          <li
            key={item.key}
            className={cn(
              "group relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted",
              item.status === "error" && "border-destructive"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- blob or remote preview in an editor */}
            <img
              src={item.preview ?? item.url}
              alt={`Photo ${index + 1}${index === 0 ? " (cover)" : ""}`}
              className={cn(
                "size-full object-cover transition-opacity",
                item.status !== "done" && "opacity-50"
              )}
            />

            {index === 0 && item.status === "done" && (
              <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                <Star className="size-3 fill-current" aria-hidden="true" />
                Cover
              </span>
            )}

            {item.status === "uploading" && (
              <span className="absolute inset-0 flex items-center justify-center gap-2 text-sm font-medium">
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                Uploading…
              </span>
            )}

            {item.status === "error" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/80 p-3 text-center">
                <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  <span className="line-clamp-2">
                    {item.error ?? "Upload failed"}
                  </span>
                </p>
                {item.file && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => upload(item.key, item.file as File)}
                    disabled={disabled}
                  >
                    <RotateCcw data-icon="inline-start" />
                    Retry
                  </Button>
                )}
              </div>
            )}

            <div className="absolute top-2 right-2 flex gap-1.5 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
              {index > 0 && item.status === "done" && (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="secondary"
                  className="rounded-full shadow-card"
                  onClick={() => makeCover(item.key)}
                  disabled={disabled}
                  aria-label={`Make photo ${index + 1} the cover`}
                  title="Make cover"
                >
                  <Star aria-hidden="true" />
                </Button>
              )}
              <Button
                type="button"
                size="icon-sm"
                variant="secondary"
                className="rounded-full shadow-card"
                onClick={() => remove(item)}
                disabled={disabled}
                aria-label={`Remove photo ${index + 1}`}
                title="Remove"
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}

        {!full && (
          <li className={cn(value.length === 0 && "col-span-full")}>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault()
                if (!disabled) setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                addFiles(event.dataTransfer.files)
              }}
              disabled={disabled}
              aria-describedby={describedBy}
              className={cn(
                "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted/40 p-4 text-center text-muted-foreground transition-colors outline-none hover:border-primary hover:text-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
                value.length === 0 ? "min-h-48" : "aspect-[4/3]",
                dragging && "border-primary bg-secondary text-primary",
                invalid && "border-destructive"
              )}
            >
              <ImagePlus className="size-8" aria-hidden="true" />
              <span className="text-sm font-medium text-foreground">
                {value.length === 0 ? "Add photos" : "Add more"}
              </span>
              {value.length === 0 && (
                <span className="text-xs">
                  Click to choose, or drag photos here
                </span>
              )}
            </button>
          </li>
        )}
      </ul>

      <p
        id={describedBy}
        className="text-xs text-muted-foreground"
        aria-live="polite"
      >
        {uploadingCount > 0
          ? `Uploading ${uploadingCount} ${uploadingCount === 1 ? "photo" : "photos"}…`
          : `${doneCount} of ${maxFiles} photos · JPG, PNG or WebP, up to ${formatBytes(maxBytes)} each. The first photo is the cover.`}
      </p>

      <input
        ref={inputRef}
        id={id}
        type="file"
        multiple
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => addFiles(event.target.files)}
      />
    </div>
  )
}
