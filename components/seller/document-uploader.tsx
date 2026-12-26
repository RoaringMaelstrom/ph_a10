"use client"

import * as React from "react"
import {
  AlertCircle,
  IdCard,
  Loader2,
  RefreshCw,
  RotateCcw,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { getErrorMessage } from "@/lib/api"
import { uploadImage } from "@/lib/upload"
import { cn } from "@/lib/utils"
import {
  checkImageFile,
  formatBytes,
  IMAGE_ACCEPT,
} from "@/lib/validations/image"
import type { SellerDocumentItem } from "@/lib/validations/seller-application"

type Update = (item: SellerDocumentItem | null) => SellerDocumentItem | null

let keySeed = 0
const nextKey = () => `doc-${Date.now().toString(36)}-${keySeed++}`

/**
 * Single ID document picker (NID, passport or trade licence photo). Like the
 * listing photos, it uploads to Cloudinary as soon as it is picked, into the
 * private `seller-documents` folder, so the form only sends a URL.
 */
export function DocumentUploader({
  id,
  value,
  onChange,
  onReject,
  maxBytes,
  invalid,
  disabled,
  describedBy,
}: {
  id?: string
  value: SellerDocumentItem | null
  /** Receives an updater: an upload may finish after a replace or remove. */
  onChange: (update: Update) => void
  onReject?: (message: string) => void
  maxBytes: number
  invalid?: boolean
  disabled?: boolean
  describedBy?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)
  // A saved document whose preview can't load shows an icon instead.
  const [brokenSrc, setBrokenSrc] = React.useState<string | undefined>()
  const preview = React.useRef<string | null>(null)

  const freePreview = React.useCallback(() => {
    if (preview.current) URL.revokeObjectURL(preview.current)
    preview.current = null
  }, [])

  React.useEffect(() => freePreview, [freePreview])

  /** Applies changes only if this document is still the current one. */
  function patch(key: string, changes: Partial<SellerDocumentItem>) {
    onChange((item) => (item?.key === key ? { ...item, ...changes } : item))
  }

  async function upload(key: string, file: File) {
    patch(key, { status: "uploading", error: undefined })
    try {
      const { url } = await uploadImage(file, "seller-documents")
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
      onReject?.(`${file.name}: ${problem.toLowerCase()}`)
      return
    }

    freePreview()
    preview.current = URL.createObjectURL(file)
    const item: SellerDocumentItem = {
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
      ? "Uploading your document…"
      : value?.status === "done"
        ? "Document uploaded. Make sure every detail is easy to read."
        : `JPG, PNG or WebP, up to ${formatBytes(maxBytes)}. Only our review team can see it.`

  return (
    <div className="flex flex-col gap-3">
      {value ? (
        <div
          className={cn(
            "flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center",
            (invalid || value.status === "error") && "border-destructive"
          )}
        >
          <div className="relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-48">
            {brokenSrc === (value.preview ?? value.url) ? (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <IdCard className="size-10" aria-hidden="true" />
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- blob or remote preview in an editor
              <img
                src={value.preview ?? value.url}
                alt="Your ID document"
                onError={() => setBrokenSrc(value.preview ?? value.url)}
                className={cn(
                  "size-full object-contain transition-opacity",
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
                {value.file?.name ?? "Document from your last application"}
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
          <IdCard className="size-8" aria-hidden="true" />
          <span className="text-sm font-medium text-foreground">
            Upload your ID document
          </span>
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
