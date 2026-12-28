"use client"

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Send } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { DocumentUploader } from "@/components/seller/document-uploader"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import {
  sellerDocumentHref,
  type SellerApplication,
} from "@/lib/seller-application"
import {
  BUSINESS_DESCRIPTION_MAX,
  BUSINESS_NAME_MAX,
  SELLER_DOCUMENT_MAX_BYTES,
  sellerApplicationFormSchema,
  type SellerApplicationBody,
  type SellerApplicationFormInput,
  type SellerDocumentItem,
} from "@/lib/validations/seller-application"

/** API field paths (request body) → form fields. */
const FIELD_FOR_PATH: Record<string, keyof SellerApplicationFormInput> = {
  businessName: "businessName",
  businessDescription: "businessDescription",
  phone: "phone",
  nidOrDocument: "document",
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
 * Business details, contact number and an ID document. The same form starts
 * a new application, completes one started at sign-up, or re-applies after
 * a rejection (prefilled from `previous`).
 */
export function ApplicationForm({
  previous,
  phone,
  resubmit,
  onSubmitted,
  onCancel,
}: {
  previous: SellerApplication | null
  /** The phone number on the user's profile, used when there is none yet. */
  phone: string
  resubmit?: boolean
  onSubmitted: (application: SellerApplication) => void
  onCancel?: () => void
}) {
  const [done, setDone] = React.useState(false)

  const form = useForm<
    SellerApplicationFormInput,
    unknown,
    SellerApplicationBody
  >({
    resolver: zodResolver(sellerApplicationFormSchema),
    mode: "onTouched",
    defaultValues: {
      businessName: previous?.businessName ?? "",
      businessDescription: previous?.businessDescription ?? "",
      phone: previous?.phone ?? phone,
      document: previous?.nidOrDocument
        ? {
            key: "saved",
            status: "done",
            url: previous.nidOrDocument,
            preview: sellerDocumentHref(previous),
          }
        : null,
      confirm: false,
    },
  })
  const { isSubmitting, isDirty } = form.formState
  const busy = isSubmitting || done

  const document = useWatch({ control: form.control, name: "document" })
  const description = useWatch({
    control: form.control,
    name: "businessDescription",
  })
  const uploading = document?.status === "uploading"

  // Warn before closing the tab with unsaved details or an upload running.
  React.useEffect(() => {
    if (done || (!isDirty && !uploading)) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [done, isDirty, uploading])

  const updateDocument = React.useCallback(
    (
      update: (item: SellerDocumentItem | null) => SellerDocumentItem | null
    ) => {
      form.setValue("document", update(form.getValues("document")), {
        shouldDirty: true,
        shouldValidate: form.formState.submitCount > 0,
      })
    },
    [form]
  )

  async function onSubmit(values: SellerApplicationBody) {
    let application: SellerApplication
    try {
      const { data } = await api.post<SellerApplication>(
        "/seller-applications",
        values,
        { auth: true }
      )
      application = data
    } catch (error) {
      let mapped = false
      if (error instanceof ApiError) {
        for (const { path, message } of error.errors) {
          const name = FIELD_FOR_PATH[path.split(".")[0]]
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
    toast.success(
      resubmit ? "Application sent again" : "Application submitted",
      {
        description:
          "Our team will review it, usually within 1–2 business days.",
      }
    )
    onSubmitted(application)
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
      aria-label="Seller application"
    >
      <Section
        title="Your business"
        description="Buyers see your shop name on every listing. Individuals can use their own name."
      >
        <FieldGroup>
          <Controller
            control={form.control}
            name="businessName"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="application-business-name">
                  Shop or business name
                </FieldLabel>
                <Input
                  {...field}
                  id="application-business-name"
                  maxLength={BUSINESS_NAME_MAX}
                  autoComplete="organization"
                  placeholder="e.g. Rahim’s Gadget Corner"
                  aria-invalid={fieldState.invalid}
                  disabled={busy}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="businessDescription"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="application-business-description">
                  What will you sell?
                </FieldLabel>
                <Textarea
                  {...field}
                  id="application-business-description"
                  rows={5}
                  maxLength={BUSINESS_DESCRIPTION_MAX}
                  placeholder="The kinds of items you’ll list, where they come from and how you look after them."
                  aria-invalid={fieldState.invalid}
                  aria-describedby="application-description-count"
                  disabled={busy}
                  className="min-h-32 resize-y"
                />
                <div className="flex items-start justify-between gap-4">
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : (
                    <FieldDescription>
                      Helps our team understand your shop. Only reviewers see
                      this.
                    </FieldDescription>
                  )}
                  <span
                    id="application-description-count"
                    className="shrink-0 text-xs text-muted-foreground tabular-nums"
                  >
                    {description.length}/{BUSINESS_DESCRIPTION_MAX}
                  </span>
                </div>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="phone"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="application-phone">
                  Mobile number
                </FieldLabel>
                <Input
                  {...field}
                  id="application-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="01712 345678"
                  aria-invalid={fieldState.invalid}
                  disabled={busy}
                  className="sm:max-w-xs"
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    We may call to confirm your details. It isn’t shown to
                    buyers.
                  </FieldDescription>
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </Section>

      <Section
        title="Verify your identity"
        description="A clear photo of your national ID card (NID), passport or trade licence. It keeps the marketplace safe for everyone."
      >
        <Controller
          control={form.control}
          name="document"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="application-document" className="sr-only">
                ID document
              </FieldLabel>
              <DocumentUploader
                id="application-document"
                value={field.value}
                onChange={updateDocument}
                onReject={(message) => toast.error(message)}
                maxBytes={SELLER_DOCUMENT_MAX_BYTES}
                invalid={fieldState.invalid}
                disabled={busy}
                describedBy="application-document-hint"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </Section>

      <Controller
        control={form.control}
        name="confirm"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <div className="flex items-start gap-3">
              <Checkbox
                id="application-confirm"
                name={field.name}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid}
                disabled={busy}
                className="mt-0.5"
              />
              <FieldLabel
                htmlFor="application-confirm"
                className="leading-snug font-normal"
              >
                <span>
                  These details are accurate, and I agree to the{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    seller terms
                  </Link>
                  .
                </span>
              </FieldLabel>
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" />
              Submitting…
            </>
          ) : (
            <>
              <Send data-icon="inline-start" />
              {resubmit ? "Send application again" : "Submit application"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
