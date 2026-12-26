"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Send } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { ImageUploader } from "@/components/listings/image-uploader"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import {
  LISTING_CONDITIONS,
  type CategorySummary,
  type ListingCondition,
  type SellerListing,
} from "@/lib/listings"
import { SELLER_LISTINGS_PATH } from "@/lib/seller"
import {
  LISTING_DESCRIPTION_MAX,
  LISTING_IMAGE_MAX_BYTES,
  LISTING_IMAGES_MAX,
  LISTING_TITLE_MAX,
  listingFormSchema,
  type ListingFormInput,
  type ListingFormValues,
  type ListingImageItem,
} from "@/lib/validations/listing"

const FIELD_NAMES = [
  "images",
  "title",
  "category",
  "condition",
  "description",
  "price",
  "location",
] as const satisfies readonly (keyof ListingFormInput)[]

function toDefaults(listing?: SellerListing): ListingFormInput {
  if (!listing) {
    return {
      images: [],
      title: "",
      category: "",
      condition: "",
      description: "",
      price: "",
      location: "",
    }
  }
  return {
    images: listing.images.map((url, index): ListingImageItem => ({
      key: `saved-${index}`,
      status: "done",
      url,
    })),
    title: listing.title,
    category: listing.category?._id ?? "",
    condition: listing.condition,
    description: listing.description,
    price: String(listing.price),
    location: listing.location,
  }
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </section>
  )
}

/**
 * Create or edit a listing. New and edited listings both go to the admin
 * review queue, so the copy says "submit for review" rather than "publish".
 */
export function ListingForm({
  categories,
  listing,
}: {
  categories: CategorySummary[]
  listing?: SellerListing
}) {
  const router = useRouter()
  const isEdit = Boolean(listing)
  const [done, setDone] = React.useState(false)

  const form = useForm<ListingFormInput, unknown, ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    mode: "onTouched",
    defaultValues: toDefaults(listing),
  })
  const { isSubmitting, isDirty } = form.formState
  const busy = isSubmitting || done

  const images = useWatch({ control: form.control, name: "images" })
  const description = useWatch({ control: form.control, name: "description" })
  const uploading = images.some((item) => item.status === "uploading")

  // Warn before closing the tab with unsaved work or uploads in flight.
  React.useEffect(() => {
    if (done || (!isDirty && !uploading)) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [done, isDirty, uploading])

  const updateImages = React.useCallback(
    (update: (items: ListingImageItem[]) => ListingImageItem[]) => {
      form.setValue("images", update(form.getValues("images")), {
        shouldDirty: true,
        // Re-check once the seller has tried to submit, so the message
        // clears as soon as the uploads finish.
        shouldValidate: form.formState.submitCount > 0,
      })
    },
    [form]
  )

  async function onSubmit(values: ListingFormValues) {
    try {
      if (listing) {
        await api.patch(`/listings/${listing._id}`, values, { auth: true })
      } else {
        await api.post("/listings", values, { auth: true })
      }
    } catch (error) {
      // Map the API's field errors (zod paths) onto the form.
      let mapped = false
      if (error instanceof ApiError) {
        for (const { path, message } of error.errors) {
          const name = FIELD_NAMES.find((field) => path.split(".")[0] === field)
          if (name) {
            form.setError(name, { message })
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

    setDone(true)
    toast.success(isEdit ? "Changes saved" : "Listing submitted", {
      description:
        "Our team will review it, usually within a day. We’ll let you know when it’s live.",
    })
    router.push(SELLER_LISTINGS_PATH)
    router.refresh()
  }

  const submitLabel = !listing
    ? "Submit for review"
    : listing.status === "pending"
      ? "Save changes"
      : "Save and resubmit"

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
    >
      <Section
        title="Photos"
        description={`Add up to ${LISTING_IMAGES_MAX} clear photos. Show the whole item and any marks or damage.`}
      >
        <Controller
          control={form.control}
          name="images"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="listing-images" className="sr-only">
                Photos
              </FieldLabel>
              <ImageUploader
                id="listing-images"
                value={field.value}
                onChange={updateImages}
                onReject={(message) => toast.error(message)}
                maxFiles={LISTING_IMAGES_MAX}
                maxBytes={LISTING_IMAGE_MAX_BYTES}
                invalid={fieldState.invalid}
                disabled={busy}
                describedBy="listing-images-hint"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </Section>

      <Section title="About the item">
        <FieldGroup>
          <Controller
            control={form.control}
            name="title"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="listing-title">Title</FieldLabel>
                <Input
                  {...field}
                  id="listing-title"
                  maxLength={LISTING_TITLE_MAX}
                  placeholder="e.g. iPhone 13, 128 GB, blue"
                  aria-invalid={fieldState.invalid}
                  disabled={busy}
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    Brand, model and the most important detail.
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="category"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="listing-category">Category</FieldLabel>
                <Select
                  items={categories.map((category) => ({
                    value: category._id,
                    label: category.name,
                  }))}
                  name={field.name}
                  value={field.value === "" ? null : field.value}
                  onValueChange={(value) => field.onChange(value ?? "")}
                  onOpenChange={(open) => {
                    if (!open) field.onBlur()
                  }}
                  disabled={busy}
                >
                  <SelectTrigger
                    id="listing-category"
                    ref={field.ref}
                    className="w-full sm:max-w-sm"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {categories.map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="condition"
            render={({ field, fieldState }) => (
              <FieldSet data-invalid={fieldState.invalid}>
                <FieldLegend variant="label">Condition</FieldLegend>
                <RadioGroup
                  name={field.name}
                  value={field.value === "" ? null : field.value}
                  onValueChange={(value) =>
                    field.onChange(value as ListingCondition)
                  }
                  disabled={busy}
                  aria-invalid={fieldState.invalid}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {LISTING_CONDITIONS.map(({ value, label, hint }) => (
                    <FieldLabel key={value} htmlFor={`condition-${value}`}>
                      <Field orientation="horizontal">
                        <FieldContent>
                          <FieldTitle>{label}</FieldTitle>
                          <FieldDescription>{hint}</FieldDescription>
                        </FieldContent>
                        <RadioGroupItem
                          value={value}
                          id={`condition-${value}`}
                        />
                      </Field>
                    </FieldLabel>
                  ))}
                </RadioGroup>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </FieldSet>
            )}
          />

          <Controller
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="listing-description">
                  Description
                </FieldLabel>
                <Textarea
                  {...field}
                  id="listing-description"
                  rows={7}
                  maxLength={LISTING_DESCRIPTION_MAX}
                  placeholder="How old is it, how was it used, what’s included, and is anything worn or missing?"
                  aria-invalid={fieldState.invalid}
                  aria-describedby="listing-description-count"
                  disabled={busy}
                  className="min-h-40 resize-y"
                />
                <div className="flex items-start justify-between gap-4">
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : (
                    <FieldDescription>
                      Honest details mean fewer questions and returns. Line
                      breaks are kept.
                    </FieldDescription>
                  )}
                  <span
                    id="listing-description-count"
                    className="shrink-0 text-xs text-muted-foreground tabular-nums"
                  >
                    {description.length}/{LISTING_DESCRIPTION_MAX}
                  </span>
                </div>
              </Field>
            )}
          />
        </FieldGroup>
      </Section>

      <Section title="Price and location">
        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="price"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="listing-price">Price</FieldLabel>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  >
                    ৳
                  </span>
                  <Input
                    {...field}
                    id="listing-price"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="12,500"
                    aria-invalid={fieldState.invalid}
                    disabled={busy}
                    className="pl-7"
                  />
                </div>
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>In taka, whole numbers.</FieldDescription>
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="location"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="listing-location">Location</FieldLabel>
                <Input
                  {...field}
                  id="listing-location"
                  autoComplete="address-level2"
                  placeholder="e.g. Dhanmondi, Dhaka"
                  aria-invalid={fieldState.invalid}
                  disabled={busy}
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    Area and city. Buyers filter by this.
                  </FieldDescription>
                )}
              </Field>
            )}
          />
        </div>
      </Section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Button
          variant="ghost"
          size="lg"
          nativeButton={false}
          render={<Link href={SELLER_LISTINGS_PATH} />}
        >
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={busy || (isEdit && !isDirty)}>
          {busy ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <Send data-icon="inline-start" />
          )}
          {isSubmitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  )
}
