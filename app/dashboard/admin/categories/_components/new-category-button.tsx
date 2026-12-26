"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"

import { CategoryFormDialog } from "./category-form-dialog"

/** Opens the create dialog; the list reloads once the category is saved. */
export function NewCategoryButton() {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [, startRefresh] = React.useTransition()

  return (
    <>
      <Button size="lg" onClick={() => setOpen(true)}>
        <Plus data-icon="inline-start" />
        New category
      </Button>
      <CategoryFormDialog
        open={open}
        onOpenChange={setOpen}
        onSaved={() => startRefresh(() => router.refresh())}
      />
    </>
  )
}
