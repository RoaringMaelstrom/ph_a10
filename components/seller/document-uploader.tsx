"use client"

import { IdCard } from "lucide-react"

import { SingleImageUploader } from "@/components/single-image-uploader"
import { formatBytes } from "@/lib/validations/image"
import type { SellerDocumentItem } from "@/lib/validations/seller-application"

/**
 * Single ID document picker (NID, passport or trade licence photo). It
 * uploads into the private `seller-documents` folder as soon as it is picked.
 */
export function DocumentUploader({
  maxBytes,
  ...props
}: {
  id?: string
  value: SellerDocumentItem | null
  onChange: (
    update: (item: SellerDocumentItem | null) => SellerDocumentItem | null
  ) => void
  onReject?: (message: string) => void
  maxBytes: number
  invalid?: boolean
  disabled?: boolean
  describedBy?: string
}) {
  return (
    <SingleImageUploader
      {...props}
      folder="seller-documents"
      maxBytes={maxBytes}
      icon={IdCard}
      label="Upload your ID document"
      alt="Your ID document"
      savedName="Document from your last application"
      hints={{
        idle: `JPG, PNG or WebP, up to ${formatBytes(maxBytes)}. Only our review team can see it.`,
        uploading: "Uploading your document…",
        done: "Document uploaded. Make sure every detail is easy to read.",
      }}
    />
  )
}
