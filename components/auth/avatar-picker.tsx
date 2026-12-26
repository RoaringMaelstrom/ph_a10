"use client"

import * as React from "react"
import { Camera, Trash2, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  checkImageFile,
  formatBytes,
  IMAGE_ACCEPT,
} from "@/lib/validations/image"

type AvatarPickerProps = {
  id?: string
  value: File | undefined
  onChange: (file: File | undefined) => void
  /** Called with a message when a picked file fails the type/size check. */
  onReject?: (message: string) => void
  maxBytes: number
  invalid?: boolean
  disabled?: boolean
  describedBy?: string
}

/** Round photo picker with a local preview. Nothing is uploaded here. */
export function AvatarPicker({
  id,
  value,
  onChange,
  onReject,
  maxBytes,
  invalid,
  disabled,
  describedBy,
}: AvatarPickerProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const preview = React.useMemo(
    () => (value ? URL.createObjectURL(value) : null),
    [value]
  )

  // Free the blob URL when the file changes or the picker unmounts.
  React.useEffect(() => {
    if (!preview) return
    return () => URL.revokeObjectURL(preview)
  }, [preview])

  function handleFiles(files: FileList | null) {
    const file = files?.[0]
    // Reset so picking the same file again still fires onChange.
    if (inputRef.current) inputRef.current.value = ""
    if (!file) return
    const problem = checkImageFile(file, maxBytes)
    if (problem) {
      onReject?.(problem)
      return
    }
    onChange(file)
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        aria-label={value ? "Change profile photo" : "Add profile photo"}
        className={cn(
          "group relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-input bg-muted text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-50",
          value && "border-solid border-transparent",
          invalid && "border-destructive"
        )}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview
          <img
            src={preview}
            alt="Selected profile photo"
            className="size-full object-cover"
          />
        ) : (
          <UserRound className="size-8" aria-hidden="true" />
        )}
        <span className="absolute inset-x-0 bottom-0 flex h-6 items-center justify-center bg-foreground/60 text-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Camera className="size-3.5" aria-hidden="true" />
        </span>
      </button>

      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
          >
            <Camera data-icon="inline-start" />
            {value ? "Change photo" : "Upload photo"}
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(undefined)}
              disabled={disabled}
            >
              <Trash2 data-icon="inline-start" />
              Remove
            </Button>
          )}
        </div>
        <p id={describedBy} className="truncate text-xs text-muted-foreground">
          {value
            ? `${value.name} · ${formatBytes(value.size)}`
            : `JPG, PNG or WebP, up to ${formatBytes(maxBytes)}`}
        </p>
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => handleFiles(event.target.files)}
      />
    </div>
  )
}
