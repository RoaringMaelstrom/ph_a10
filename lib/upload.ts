import { api, ApiError } from "@/lib/api"

/**
 * Signed direct upload to Cloudinary (browser only).
 *
 * 1. The Express API signs the upload (POST /uploads/signature, requires a
 *    signed-in user). The Cloudinary secret never reaches the browser.
 * 2. The browser posts the file straight to Cloudinary, so large images
 *    never pass through a Vercel function body.
 */

export type UploadFolder =
  "avatars" | "listings" | "seller-documents" | "categories"

/** Response of POST /uploads/signature (server module `uploads`). */
export type UploadSignature = {
  cloudName: string
  apiKey: string
  timestamp: number
  signature: string
  folder: string
  /** Only for ID documents: Cloudinary stores them privately. */
  type?: "authenticated"
}

export type UploadedImage = {
  /**
   * Public URL. For ID documents, which have none, the reference the API
   * expects instead: "<public id>.<format>".
   */
  url: string
  publicId: string
  width: number
  height: number
}

type CloudinaryUploadResponse = {
  secure_url: string
  public_id: string
  format: string
  width: number
  height: number
  error?: { message: string }
}

export async function uploadImage(
  file: File,
  folder: UploadFolder
): Promise<UploadedImage> {
  const { data: sig } = await api.post<UploadSignature>(
    "/uploads/signature",
    { folder },
    { auth: true }
  )

  const form = new FormData()
  form.append("file", file)
  form.append("api_key", sig.apiKey)
  form.append("timestamp", String(sig.timestamp))
  form.append("signature", sig.signature)
  form.append("folder", sig.folder)
  if (sig.type) form.append("type", sig.type)

  let response: Response
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
      { method: "POST", body: form }
    )
  } catch {
    throw new ApiError(0, "Couldn't reach the image service. Try again.")
  }

  const json = (await response
    .json()
    .catch(() => null)) as CloudinaryUploadResponse | null

  if (!response.ok || !json?.secure_url) {
    throw new ApiError(
      response.status,
      json?.error?.message ?? "Image upload failed. Try another image."
    )
  }

  return {
    url: sig.type ? `${json.public_id}.${json.format}` : json.secure_url,
    publicId: json.public_id,
    width: json.width,
    height: json.height,
  }
}
