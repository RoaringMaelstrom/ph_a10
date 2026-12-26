"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import {
  AvatarUploader,
  SAVED_AVATAR_KEY,
} from "@/components/profile/avatar-uploader"
import { Button } from "@/components/ui/button"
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
import { authClient } from "@/lib/auth-client"
import type { UserProfile } from "@/lib/profile"
import { NAME_MAX_LENGTH } from "@/lib/validations/auth"
import { PROFILE_IMAGE_MAX_BYTES } from "@/lib/validations/image"
import {
  PROFILE_ADDRESS_MAX,
  profileFormSchema,
  type ProfileAvatarItem,
  type ProfileFormInput,
  type ProfileFormValues,
  type ProfileUpdateBody,
} from "@/lib/validations/profile"
import {
  BUSINESS_DESCRIPTION_MAX,
  BUSINESS_DESCRIPTION_MIN,
  BUSINESS_NAME_MAX,
} from "@/lib/validations/seller-application"

/** API field paths (request body) → form fields. */
const FIELD_FOR_PATH: Record<string, keyof ProfileFormInput> = {
  name: "name",
  image: "avatar",
  phone: "phone",
  address: "address",
  businessName: "businessName",
  businessDescription: "businessDescription",
}

function toFormInput(profile: UserProfile): ProfileFormInput {
  return {
    avatar: profile.image
      ? { key: SAVED_AVATAR_KEY, status: "done", url: profile.image }
      : null,
    name: profile.name,
    phone: profile.phone ?? "",
    address: profile.address ?? "",
    businessName: profile.businessName ?? "",
    businessDescription: profile.businessDescription ?? "",
  }
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  )
}

/**
 * Personal details for everyone; approved sellers also edit their shop.
 * Saves through PATCH /users/me, then refreshes the session so the navbar
 * and the dashboard sidebar show the new name and photo.
 */
export function ProfileForm({
  profile,
  business,
}: {
  profile: UserProfile
  /** Show and send the shop fields (approved sellers only). */
  business: boolean
}) {
  const router = useRouter()
  const [saved, setSaved] = React.useState(profile)

  const form = useForm<ProfileFormInput, unknown, ProfileFormValues>({
    resolver: zodResolver(profileFormSchema(business)),
    mode: "onTouched",
    defaultValues: toFormInput(profile),
  })
  const { isSubmitting, isDirty } = form.formState

  const avatar = useWatch({ control: form.control, name: "avatar" })
  const name = useWatch({ control: form.control, name: "name" })
  const description = useWatch({
    control: form.control,
    name: "businessDescription",
  })
  const uploading = avatar?.status === "uploading"

  // Inputs are disabled while saving, so a field the API rejected is focused
  // once the submit has finished.
  const [rejectedField, setRejectedField] = React.useState<
    keyof ProfileFormInput | null
  >(null)
  React.useEffect(() => {
    if (!isSubmitting && rejectedField) form.setFocus(rejectedField)
  }, [isSubmitting, rejectedField, form])

  // Warn before closing the tab with unsaved changes or an upload running.
  React.useEffect(() => {
    if (!isDirty && !uploading) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty, uploading])

  const updateAvatar = React.useCallback(
    (update: (item: ProfileAvatarItem | null) => ProfileAvatarItem | null) => {
      const next = update(form.getValues("avatar"))
      // An upload in progress is not an error yet: clear the old message and
      // check again once it finishes (only after a first submit).
      const uploadingNow = next?.status === "uploading"
      if (uploadingNow) form.clearErrors("avatar")
      form.setValue("avatar", next, {
        shouldDirty: true,
        shouldValidate: !uploadingNow && form.formState.submitCount > 0,
      })
    },
    [form]
  )

  async function onSubmit(values: ProfileFormValues) {
    setRejectedField(null)
    const body: ProfileUpdateBody = {
      name: values.name,
      phone: values.phone,
      address: values.address,
    }
    if (values.image !== saved.image) body.image = values.image
    if (business) {
      body.businessName = values.businessName
      body.businessDescription = values.businessDescription
    }

    let updated: UserProfile
    try {
      const { data } = await api.patch<UserProfile>("/users/me", body, {
        auth: true,
      })
      updated = data
    } catch (error) {
      let mapped = false
      if (error instanceof ApiError) {
        for (const { path, message } of error.errors) {
          const field = FIELD_FOR_PATH[path.split(".")[0]]
          if (field) {
            form.setError(field, { message })
            if (!mapped) setRejectedField(field)
            mapped = true
          }
        }
        // Selling was paused or revoked since the page loaded.
        if (error.status === 403) router.refresh()
      }
      toast.error(
        mapped
          ? "Some details need another look. Check the highlighted fields."
          : getErrorMessage(error)
      )
      return
    }

    setSaved(updated)
    form.reset(toFormInput(updated))
    toast.success("Profile saved")

    // The session cookie caches the user for a few minutes: reload it from
    // the database, tell any open useSession() to refetch, and re-render the
    // server-side dashboard shell.
    await authClient
      .getSession({ query: { disableCookieCache: true } })
      .catch(() => null)
    authClient.$store.notify("$sessionSignal")
    router.refresh()
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
      aria-label="Profile settings"
    >
      <Section
        title="Personal details"
        description="Your name and photo appear across Bechedaw, for example on your orders and reviews."
      >
        <FieldGroup>
          <Controller
            control={form.control}
            name="avatar"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="profile-photo">Profile photo</FieldLabel>
                <AvatarUploader
                  id="profile-photo"
                  name={name || saved.name}
                  value={field.value}
                  onChange={updateAvatar}
                  onReject={(message) => toast.error(message)}
                  maxBytes={PROFILE_IMAGE_MAX_BYTES}
                  invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  describedBy="profile-photo-hint"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                <Input
                  {...field}
                  id="profile-name"
                  maxLength={NAME_MAX_LENGTH}
                  autoComplete="name"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  className="sm:max-w-md"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Field>
            <FieldLabel htmlFor="profile-email">Email</FieldLabel>
            <Input
              id="profile-email"
              type="email"
              value={saved.email}
              readOnly
              aria-describedby="profile-email-hint"
              className="bg-muted/50 text-muted-foreground sm:max-w-md"
            />
            <FieldDescription id="profile-email-hint">
              You sign in with this address. It can’t be changed here.
            </FieldDescription>
          </Field>

          <Controller
            control={form.control}
            name="phone"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="profile-phone">
                  Mobile number
                  {!business && (
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  )}
                </FieldLabel>
                <Input
                  {...field}
                  id="profile-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="01712 345678"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  className="sm:max-w-xs"
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    {business
                      ? "Our team may call you about your shop. We also fill it in at checkout. Buyers don’t see it."
                      : "We fill it in for you at checkout. Other members don’t see it."}
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="address"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="profile-address">
                  Address
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </FieldLabel>
                <Textarea
                  {...field}
                  id="profile-address"
                  rows={2}
                  maxLength={PROFILE_ADDRESS_MAX}
                  autoComplete="street-address"
                  placeholder="House, road and area"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  className="min-h-16 resize-y"
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    Your usual delivery address. We fill it in at checkout.
                  </FieldDescription>
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </Section>

      {business && (
        <Section
          title="Your shop"
          description="Buyers see your shop name on your listings and orders."
        >
          <FieldGroup>
            <Controller
              control={form.control}
              name="businessName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="profile-business-name">
                    Shop or business name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="profile-business-name"
                    maxLength={BUSINESS_NAME_MAX}
                    autoComplete="organization"
                    aria-invalid={fieldState.invalid}
                    disabled={isSubmitting}
                    className="sm:max-w-md"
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
                  <FieldLabel htmlFor="profile-business-description">
                    About your shop
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="profile-business-description"
                    rows={5}
                    maxLength={BUSINESS_DESCRIPTION_MAX}
                    placeholder="The kinds of items you list, where they come from and how you look after them."
                    aria-invalid={fieldState.invalid}
                    aria-describedby="profile-description-count"
                    disabled={isSubmitting}
                    className="min-h-32 resize-y"
                  />
                  <div className="flex items-start justify-between gap-4">
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription>
                        At least {BUSINESS_DESCRIPTION_MIN} characters.
                      </FieldDescription>
                    )}
                    <span
                      id="profile-description-count"
                      className="shrink-0 text-xs text-muted-foreground tabular-nums"
                    >
                      {description.length}/{BUSINESS_DESCRIPTION_MAX}
                    </span>
                  </div>
                </Field>
              )}
            />
          </FieldGroup>
        </Section>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        {isDirty && !isSubmitting && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => form.reset(toFormInput(saved))}
          >
            Discard changes
          </Button>
        )}
        <Button type="submit" size="lg" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" />
              Saving…
            </>
          ) : (
            <>
              <Save data-icon="inline-start" />
              Save changes
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
