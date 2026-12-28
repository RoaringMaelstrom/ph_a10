import { z } from "zod"

/** Image rules shared by every uploader (profile photo, listings, documents). */

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const
export const IMAGE_ACCEPT = IMAGE_MIME_TYPES.join(",")

export const PROFILE_IMAGE_MAX_BYTES = 2 * 1024 * 1024 // 2 MB

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`
}

/** "photo.png: image must be 2 MB or smaller" — keeps units like MB intact. */
export function fileProblem(fileName: string, problem: string): string {
  return `${fileName}: ${problem.charAt(0).toLowerCase()}${problem.slice(1)}`
}

/** Returns an error message, or null when the file is acceptable. */
export function checkImageFile(file: File, maxBytes: number): string | null {
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return "Use a JPG, PNG or WebP image"
  }
  if (file.size > maxBytes) {
    return `Image must be ${formatBytes(maxBytes)} or smaller`
  }
  return null
}

/**
 * zod schema for a picked image File. Guarded with a runtime check so the
 * module can also be imported where `File` is unavailable.
 */
export function imageFileSchema(maxBytes: number) {
  return z
    .custom<File>(
      (value) => typeof File !== "undefined" && value instanceof File,
      "Choose an image file"
    )
    .superRefine((file, ctx) => {
      const problem = checkImageFile(file, maxBytes)
      if (problem) ctx.addIssue({ code: "custom", message: problem })
    })
}

/** One image picked in a form; it uploads to Cloudinary straight away. */
export type SingleImageItem = {
  key: string
  status: "uploading" | "done" | "error"
  /**
   * Cloudinary URL once uploaded (or the saved URL when editing). For ID
   * documents, a private reference that can't be displayed.
   */
  url?: string
  /** What to display instead of `url`, e.g. a local blob for a new pick. */
  preview?: string
  file?: File
  error?: string
}
