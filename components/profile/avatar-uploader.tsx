"use client"

import * as React from "react"
import { AlertCircle, Camera, Loader2, RotateCcw, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getErrorMessage } from "@/lib/api"
import { initials } from "@/lib/navigation"
import { uploadImage } from "@/lib/upload"
import { cn } from "@/lib/utils"
import {
  checkImageFile,
  fileProblem,
  formatBytes,
  IMAGE_ACCEPT,
} from "@/lib/validations/image"
import type { ProfileAvatarItem } from "@/lib/validations/profile"

type Update = (item: ProfileAvatarItem | null) => ProfileAvatarItem | null

/** Key of the photo already on the profile (not a new pick). */
export const SAVED_AVATAR_KEY = "saved"

let keySeed = 0
const nextKey = () => `avatar-${Date.now().toString(36)}-${keySeed++}`

/**
 * Round profile photo with Change / Remove. A new photo uploads to
 * Cloudinary as soon as it is picked, so the form only sends its URL.
 */
export function AvatarUploader({
  id,
  name,
  value,
  onChange,
  onReject,
  maxBytes,
  invalid,
  disabled,
  describedBy,
}: {
  id?: string
  /** For the initials shown when there is no photo. */
  name: string
  value: ProfileAvatarItem | null
  /** Receives an updater: an upload may finish after a replace or remove. */
  onChange: (update: Update) => void
  onReject?: (message: string) => void
  maxBytes: number
  invalid?: boolean
  disabled?: boolean
  describedBy?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const preview = React.useRef<string | null>(null)
  // A saved photo that can't load shows the initials instead.
  const [brokenSrc, setBrokenSrc] = React.useState<string | undefined>()

  const freePreview = React.useCallback(() => {
    if (preview.current) URL.revokeObjectURL(preview.current)
    preview.current = null
  }, [])

  React.useEffect(() => freePreview, [freePreview])

  /** Applies changes only if this photo is still the current one. */
  function patch(key: string, changes: Partial<ProfileAvatarItem>) {
    onChange((item) => (item?.key === key ? { ...item, ...changes } : item))
  }

  async function upload(key: string, file: File) {
    patch(key, { status: "uploading", error: undefined })
    try {
      const { url } = await uploadImage(file, "avatars")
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
    const item: ProfileAvatarItem = {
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

  const src = value?.preview ?? value?.url
  const showImage = Boolean(src) && brokenSrc !== src
  const uploading = value?.status === "uploading"
  const failed = value?.status === "error"

  const hint = uploading
    ? "Uploading your photo…"
    : failed
      ? null
      : value && value.key !== SAVED_AVATAR_KEY
        ? "New photo ready. Save your changes to use it."
        : `JPG, PNG or WebP, up to ${formatBytes(maxBytes)}. Square photos look best.`

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div
        className={cn(
          "relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-2xl font-semibold text-secondary-foreground ring-1 ring-border",
          (invalid || failed) && "ring-2 ring-destructive"
        )}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob or remote preview in an editor
          <img
            src={src}
            alt="Your profile photo"
            onError={() => setBrokenSrc(src)}
            className={cn(
              "size-full object-cover transition-opacity",
              value?.status !== "done" && "opacity-40"
            )}
          />
        ) : (
          <span aria-hidden="true">{initials(name)}</span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="size-6 animate-spin" aria-hidden="true" />
            <span className="sr-only">Uploading</span>
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          {failed && value?.file && (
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
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            aria-describedby={describedBy}
          >
            <Camera data-icon="inline-start" />
            {value ? "Change photo" : "Add a photo"}
          </Button>
          {value && (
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
          )}
        </div>

        <p
          id={describedBy}
          className={cn(
            "text-xs",
            failed ? "font-medium text-destructive" : "text-muted-foreground"
          )}
          aria-live="polite"
        >
          {failed ? (
            <span className="flex items-start gap-1.5">
              <AlertCircle
                className="mt-px size-3.5 shrink-0"
                aria-hidden="true"
              />
              {value?.error ?? "Upload failed"}
            </span>
          ) : (
            hint
          )}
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
        onChange={(event) => pick(event.target.files)}
      />
    </div>
  )
}
