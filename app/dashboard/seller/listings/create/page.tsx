import type { Metadata } from "next"

import { requireApprovedSeller } from "@/lib/dal"

import { CategoryGate } from "../_components/category-gate"
import { ListingEditorShell } from "../_components/listing-editor-shell"
import { ListingForm } from "../_components/listing-form"

export const metadata: Metadata = { title: "New listing" }

export default async function CreateListingPage() {
  await requireApprovedSeller()

  return (
    <ListingEditorShell
      title="List an item"
      description="Tell buyers what you’re selling. Once our team approves it, your listing goes live for everyone."
      current="New listing"
    >
      <CategoryGate>
        {(categories) => <ListingForm categories={categories} />}
      </CategoryGate>
    </ListingEditorShell>
  )
}
