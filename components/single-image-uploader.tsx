"use client"

import * as React from "react"
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  RotateCcw,
  Trash2,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { getErrorMessage } from "@/lib/api"
import { uploadImage, type UploadFolder } from "@/lib/upload"
import { cn } from "@/lib/utils"
import {
  checkImageFile,
  fileProblem,
  IMAGE_ACCEPT,
  type SingleImageItem,
} from "@/lib/validations/image"

type Update = (item: SingleImageItem | null) => SingleImageItem | null

let keySeed = 0
const nextKey = () => `img-${Date.now().toString(36)}-${keySeed++}`

/**
 * Picker for a single image (an ID document, a category picture). Like the
 * listing photos, it uploads to Cloudinary as soon as it is picked, so the
 * form only sends a URL.
 */
export function SingleImageUploader({
  id,
  value,
  onChange,
  onReject,
  folder,
  maxBytes,
  icon: Icon,
  label,
  alt,
  savedName,
  hints,
  previewClassName,
  fit = "contain",
  invalid,
  disabled,
  describedBy,
}: {
  id?: string
  value: SingleImageItem | null
  /** Receives an updater: an upload may finish after a replace or remove. */
  onChange: (update: Update) => void
  onReject?: (message: string) => void
  folder: UploadFolder
  maxBytes: number
  /** Shown in the empty drop zone and when a preview can't load. */
  icon: LucideIcon
  /** Call to action in the empty drop zone. */
  label: string
  alt: string
  /** Name shown for an image saved earlier (it has no file name). */
  savedName: string
  /** Line under the picker; `idle` also shows when nothing is picked. */
  hints: { idle: string; uploading: string; done: string }
  /** Size of the preview, e.g. its aspect ratio and width from `sm` up. */
  previewClassName?: string
  fit?: "contain" | "cover"
  invalid?: boolean
  disabled?: boolean
  describedBy?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)
  // A saved image whose preview can't load shows the icon instead.
  const [brokenSrc, setBrokenSrc] = React.useState<string | undefined>()
  const preview = React.useRef<string | null>(null)

  const freePreview = React.useCallback(() => {
    if (preview.current) URL.revokeObjectURL(preview.current)
    preview.current = null
  }, [])

  React.useEffect(() => freePreview, [freePreview])

  /** Applies changes only if this image is still the current one. */
  function patch(key: string, changes: Partial<SingleImageItem>) {
    onChange((item) => (item?.key === key ? { ...item, ...changes } : item))
  }

  async function upload(key: string, file: File) {
    patch(key, { status: "uploading", error: undefined })
    try {
      const { url } = await uploadImage(file, folder)
      patch(key, { status: "done", url })
    } catch (error) {
      patch(key, { status: "error", error: getErrorMessage(error) })
    }
  }

  function pick(files: FileList | null) {
    const file = files?.[0]
    // Reset so picking the same file again still fires onChange.
    if (inputRef.current) inputRef.current.value = ""
    if (!file || disabled) return

    const problem = checkImageFile(file, maxBytes)
    if (problem) {
      onReject?.(fileProblem(file.name, problem))
      return
    }

    freePreview()
    preview.current = URL.createObjectURL(file)
    const item: SingleImageItem = {
      key: nextKey(),
      status: "uploading",
      preview: preview.current,
      file,
    }
    onChange(() => item)
    void upload(item.key, file)
  }

  function remove() {
    freePreview()
    onChange(() => null)
  }

  const choose = () => inputRef.current?.click()

  const hint =
    value?.status === "uploading"
      ? hints.uploading
      : value?.status === "done"
        ? hints.done
        : hints.idle

  const src = value?.preview ?? value?.url

  return (
    <div className="flex flex-col gap-3">
      {value ? (
        <div
          className={cn(
            "flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center",
            (invalid || value.status === "error") && "border-destructive"
          )}
        >
          <div
            className={cn(
              "relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-48",
              previewClassName
            )}
          >
            {!src || brokenSrc === src ? (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <Icon className="size-10" aria-hidden="true" />
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- blob or remote preview in an editor
              <img
                src={src}
                alt={alt}
                onError={() => setBrokenSrc(src)}
                className={cn(
                  "size-full transition-opacity",
                  fit === "cover" ? "object-cover" : "object-contain",
                  value.status !== "done" && "opacity-40"
                )}
              />
            )}
            {value.status === "uploading" && (
              <span className="absolute inset-0 flex items-center justify-center gap-2 text-sm font-medium">
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                Uploading…
              </span>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {value.status === "error" ? (
              <p className="flex items-start gap-1.5 text-sm font-medium text-destructive">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                {value.error ?? "Upload failed"}
              </p>
            ) : (
              <p className="truncate text-sm font-medium">
                {value.file?.name ?? savedName}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {value.status === "error" && value.file && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => upload(value.key, value.file as File)}
                  disabled={disabled}
                >
                  <RotateCcw data-icon="inline-start" />
                  Retry
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={choose}
                disabled={disabled}
                aria-describedby={describedBy}
              >
                <RefreshCw data-icon="inline-start" />
                Replace
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={remove}
                disabled={disabled}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 data-icon="inline-start" />
                Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={choose}
          onDragOver={(event) => {
            event.preventDefault()
            if (!disabled) setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            pick(event.dataTransfer.files)
          }}
          disabled={disabled}
          aria-describedby={describedBy}
          className={cn(
            "flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted/40 p-4 text-center text-muted-foreground transition-colors outline-none hover:border-primary hover:text-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
            dragging && "border-primary bg-secondary text-primary",
            invalid && "border-destructive"
          )}
        >
          <Icon className="size-8" aria-hidden="true" />
          <span className="text-sm font-medium text-foreground">{label}</span>
          <span className="text-xs">Click to choose, or drag a photo here</span>
        </button>
      )}

      <p
        id={describedBy}
        className="text-xs text-muted-foreground"
        aria-live="polite"
      >
        {hint}
      </p>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => pick(event.target.files)}
      />
    </div>
  )
}
