"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { ImagePlus, Loader2 } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { SingleImageUploader } from "@/components/single-image-uploader"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { AdminCategory } from "@/lib/admin"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import { categoryPath } from "@/lib/listings"
import {
  CATEGORY_DESCRIPTION_MAX,
  CATEGORY_IMAGE_MAX_BYTES,
  CATEGORY_NAME_MAX,
  categoryFormSchema,
  slugify,
  toCategoryPayload,
  type CategoryFormInput,
  type CategoryFormValues,
} from "@/lib/validations/category"
import { formatBytes, type SingleImageItem } from "@/lib/validations/image"

const FIELD_NAMES = ["name", "description", "image", "isActive"] as const

function toDefaults(category?: AdminCategory | null): CategoryFormInput {
  return {
    name: category?.name ?? "",
    description: category?.description ?? "",
    image: category?.image
      ? { key: `saved-${category._id}`, status: "done", url: category.image }
      : null,
    isActive: category?.isActive ?? true,
  }
}

/**
 * Create or edit a category. The dialog stays open until the API accepts
 * the change, so a failure keeps what the admin typed; it can't be closed
 * while saving.
 */
export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The category to edit; leave out to create one. */
  category?: AdminCategory | null
  onSaved: (saved: AdminCategory) => void
}) {
  const form = useForm<CategoryFormInput, unknown, CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    mode: "onTouched",
    defaultValues: toDefaults(category),
  })
  const { isSubmitting } = form.formState

  // Start from the category (or blank) each time the dialog opens.
  React.useEffect(() => {
    if (open) form.reset(toDefaults(category))
  }, [open, category, form])

  const name = useWatch({ control: form.control, name: "name" })
  const description = useWatch({ control: form.control, name: "description" })
  const slug = slugify(name ?? "")
  const renamed = Boolean(category && slug && slug !== category.slug)

  const updateImage = React.useCallback(
    (update: (item: SingleImageItem | null) => SingleImageItem | null) => {
      form.setValue("image", update(form.getValues("image")), {
        shouldDirty: true,
        shouldValidate: form.formState.submitCount > 0,
      })
    },
    [form]
  )

  async function onSubmit(values: CategoryFormValues) {
    const body = toCategoryPayload(values)
    let saved: AdminCategory
    try {
      const { data } = category
        ? await api.patch<AdminCategory>(`/categories/${category._id}`, body, {
            auth: true,
          })
        : await api.post<AdminCategory>("/categories", body, { auth: true })
      saved = data
    } catch (error) {
      let mapped = false
      if (error instanceof ApiError) {
        if (error.status === 409 && !error.errors.length) {
          form.setError(
            "name",
            { message: error.message },
            { shouldFocus: true }
          )
          mapped = true
        }
        for (const { path, message } of error.errors) {
          const field = FIELD_NAMES.find((key) => path.split(".")[0] === key)
          if (field) {
            form.setError(field, { message })
            mapped = true
          }
        }
      }
      toast.error(
        mapped
          ? "Some details need another look. Check the highlighted fields."
          : getErrorMessage(error)
      )
      return
    }

    toast.success(category ? "Category updated" : "Category created", {
      description: saved.isActive
        ? `“${saved.name}” is shown on the marketplace.`
        : `“${saved.name}” is hidden from buyers and sellers.`,
    })
    onSaved(saved)
    onOpenChange(false)
  }

  const nameId = "category-name"
  const descriptionId = "category-description"
  const imageHintId = "category-image-hint"

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={!isSubmitting}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
      >
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid gap-5"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>
              {category ? `Edit “${category.name}”` : "New category"}
            </DialogTitle>
            <DialogDescription>
              {category
                ? "Changes show on the marketplace as soon as you save."
                : "Sellers can file listings under it once it’s shown."}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="gap-5">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor={nameId}>Name</FieldLabel>
                  <Input
                    {...field}
                    id={nameId}
                    autoComplete="off"
                    maxLength={CATEGORY_NAME_MAX}
                    placeholder="e.g. Home appliances"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid || undefined}
                  />
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : (
                    <FieldDescription>
                      {slug ? (
                        <>
                          Address:{" "}
                          <span className="font-medium break-all text-foreground">
                            {categoryPath(slug)}
                          </span>
                          {renamed &&
                            ". Renaming changes the address, so old links stop working."}
                        </>
                      ) : (
                        "Short and plain, as buyers would search for it."
                      )}
                    </FieldDescription>
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor={descriptionId}>
                    Description{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={descriptionId}
                    rows={3}
                    maxLength={CATEGORY_DESCRIPTION_MAX}
                    placeholder="What belongs here, in a sentence."
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid || undefined}
                    className="min-h-20 resize-y"
                  />
                  <div className="flex items-start justify-between gap-3">
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription>
                        Shown on the category card.
                      </FieldDescription>
                    )}
                    <span
                      className="shrink-0 text-xs text-muted-foreground tabular-nums"
                      aria-hidden="true"
                    >
                      {(description ?? "").length}/{CATEGORY_DESCRIPTION_MAX}
                    </span>
                  </div>
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="image"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor="category-image">
                    Image{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </FieldLabel>
                  <SingleImageUploader
                    id="category-image"
                    value={field.value ?? null}
                    onChange={updateImage}
                    onReject={(message) => toast.error(message)}
                    folder="categories"
                    maxBytes={CATEGORY_IMAGE_MAX_BYTES}
                    icon={ImagePlus}
                    label="Add an image"
                    alt="Category image"
                    savedName="Current image"
                    fit="cover"
                    previewClassName="aspect-video sm:w-40"
                    hints={{
                      idle: `JPG, PNG or WebP, up to ${formatBytes(CATEGORY_IMAGE_MAX_BYTES)}. Wide photos work best. Without one, the card shows an icon.`,
                      uploading: "Uploading the image…",
                      done: "Shown on the category card.",
                    }}
                    invalid={fieldState.invalid}
                    disabled={isSubmitting}
                    describedBy={imageHintId}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <Field
                  orientation="horizontal"
                  className="rounded-xl border p-3"
                >
                  <FieldContent>
                    <FieldLabel htmlFor="category-active">
                      Show on the marketplace
                    </FieldLabel>
                    <FieldDescription>
                      {field.value
                        ? "Buyers can browse it and sellers can choose it."
                        : "Hidden from buyers and from the listing form. Listings already in it stay live."}
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id="category-active"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isSubmitting}
                  />
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={isSubmitting}
            >
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              )}
              {isSubmitting
                ? "Saving…"
                : category
                  ? "Save changes"
                  : "Create category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
