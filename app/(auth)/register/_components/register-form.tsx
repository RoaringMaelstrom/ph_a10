"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, ShoppingBag, Store } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { AvatarPicker } from "@/components/auth/avatar-picker"
import { GoogleButton } from "@/components/auth/google-button"
import { PasswordChecklist } from "@/components/auth/password-checklist"
import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { getErrorMessage } from "@/lib/api"
import { authClient, signUpWithEmail } from "@/lib/auth-client"
import { dashboardPathFor } from "@/lib/auth-redirect"
import { uploadImage } from "@/lib/upload"
import {
  registerFormSchema,
  type AccountType,
  type RegisterFormInput,
  type RegisterFormValues,
} from "@/lib/validations/auth"
import { PROFILE_IMAGE_MAX_BYTES } from "@/lib/validations/image"

const ACCOUNT_TYPE_OPTIONS: {
  value: AccountType
  title: string
  description: string
  icon: typeof ShoppingBag
}[] = [
  {
    value: "buy",
    title: "I want to buy",
    description: "Browse, save favourites and order. Ready right away.",
    icon: ShoppingBag,
  },
  {
    value: "sell",
    title: "I want to sell",
    description: "List your items once our team approves your account.",
    icon: Store,
  },
]

type Phase = "idle" | "creating" | "uploading" | "redirecting"

const PHASE_LABEL: Record<Exclude<Phase, "idle">, string> = {
  creating: "Creating your account…",
  uploading: "Uploading your photo…",
  redirecting: "Taking you in…",
}

const EMAIL_TAKEN = "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"

export function RegisterForm({
  redirectTo,
  defaultAccountType,
  googleEnabled,
}: {
  redirectTo: string | null
  defaultAccountType: AccountType
  googleEnabled: boolean
}) {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = React.useState<Phase>("idle")
  const busy = phase !== "idle"

  const form = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      accountType: defaultAccountType,
      image: undefined,
    },
  })

  const password = useWatch({ control: form.control, name: "password" })
  const accountType = useWatch({ control: form.control, name: "accountType" })

  async function onSubmit(values: RegisterFormValues) {
    setPhase("creating")

    const { data, error } = await signUpWithEmail({
      name: values.name,
      email: values.email,
      password: values.password,
      accountType: values.accountType,
    })

    if (error || !data) {
      setPhase("idle")
      if (error?.code === EMAIL_TAKEN) {
        form.setError(
          "email",
          { message: "An account with this email already exists" },
          { shouldFocus: true }
        )
        toast.error("That email is already registered. Try logging in.")
        return
      }
      toast.error(error?.message ?? "We couldn't create your account")
      return
    }

    // The account exists and the user is signed in at this point. The photo
    // is optional, so a failed upload never blocks registration.
    if (values.image) {
      setPhase("uploading")
      try {
        const { url } = await uploadImage(values.image, "avatars")
        const { error: updateError } = await authClient.updateUser({
          image: url,
        })
        if (updateError) throw new Error(updateError.message)
      } catch (uploadError) {
        console.error("Profile photo upload failed:", uploadError)
        toast.warning("Your photo couldn't be uploaded", {
          description: `${getErrorMessage(uploadError)} You can add it later from your profile.`,
        })
      }
    }

    const firstName = values.name.split(/\s+/)[0]
    if (values.accountType === "sell") {
      toast.success(`Welcome, ${firstName}! Your account is ready.`, {
        description:
          "Your seller application is pending review. We'll notify you once it's approved.",
      })
    } else {
      toast.success(`Welcome to Bechedaw, ${firstName}!`)
    }

    setPhase("redirecting")
    const role =
      data.user.role ?? (values.accountType === "sell" ? "seller" : "user")
    router.replace(redirectTo ?? dashboardPathFor(role))
    router.refresh()
  }

  const loginHref = redirectTo
    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
    : "/login"
  // Google accounts always start as buyers, so the shortcut is offered only
  // for "I want to buy". Errors land on /login, which explains them.
  const showGoogle = googleEnabled && accountType === "buy"

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="flex flex-col gap-8"
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold sm:text-4xl">Create your account</h1>
        <p className="text-muted-foreground">
          Already have one?{" "}
          <Link
            href={loginHref}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </p>
      </header>

      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            control={form.control}
            name="accountType"
            render={({ field, fieldState }) => (
              <FieldSet data-invalid={fieldState.invalid}>
                <FieldLegend variant="label">
                  How will you use Bechedaw?
                </FieldLegend>
                <RadioGroup
                  name={field.name}
                  value={field.value}
                  onValueChange={(value) =>
                    field.onChange(value as AccountType)
                  }
                  disabled={busy}
                  aria-invalid={fieldState.invalid}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {ACCOUNT_TYPE_OPTIONS.map(
                    ({ value, title, description, icon: Icon }) => (
                      <FieldLabel key={value} htmlFor={`account-type-${value}`}>
                        <Field orientation="horizontal">
                          <Icon
                            className="mt-0.5 size-5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <FieldContent>
                            <FieldTitle>{title}</FieldTitle>
                            <FieldDescription>{description}</FieldDescription>
                          </FieldContent>
                          <RadioGroupItem
                            value={value}
                            id={`account-type-${value}`}
                          />
                        </Field>
                      </FieldLabel>
                    )
                  )}
                </RadioGroup>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </FieldSet>
            )}
          />

          {showGoogle && (
            <>
              <Field>
                <GoogleButton
                  label="Sign up with Google"
                  callbackURL={redirectTo ?? "/dashboard"}
                  errorCallbackURL={loginHref}
                  disabled={busy}
                />
              </Field>
              <FieldSeparator>or sign up with email</FieldSeparator>
            </>
          )}

          <Controller
            control={form.control}
            name="image"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="register-image">
                  Profile photo{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </FieldLabel>
                <AvatarPicker
                  id="register-image"
                  value={field.value}
                  onChange={(file) => {
                    form.clearErrors("image")
                    field.onChange(file)
                  }}
                  onReject={(message) => form.setError("image", { message })}
                  maxBytes={PROFILE_IMAGE_MAX_BYTES}
                  invalid={fieldState.invalid}
                  disabled={busy}
                  describedBy="register-image-hint"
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
                <FieldLabel htmlFor="register-name">Full name</FieldLabel>
                <Input
                  {...field}
                  id="register-name"
                  autoComplete="name"
                  placeholder="Ayesha Rahman"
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
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="register-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="register-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={fieldState.invalid}
                  disabled={busy}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
            <Controller
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-password">Password</FieldLabel>
                  <PasswordInput
                    {...field}
                    id="register-password"
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                    aria-describedby="register-password-rules"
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
              name="confirmPassword"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-confirm-password">
                    Confirm password
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    id="register-confirm-password"
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                    disabled={busy}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="-mt-4 sm:col-span-2">
              <PasswordChecklist
                id="register-password-rules"
                value={password}
              />
            </div>
          </div>

          <Field>
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                  {PHASE_LABEL[phase as Exclude<Phase, "idle">]}
                </>
              ) : accountType === "sell" ? (
                "Create seller account"
              ) : (
                "Create account"
              )}
            </Button>
            <FieldDescription className="text-center">
              By creating an account you agree to our{" "}
              <Link href="/terms">Terms &amp; Conditions</Link>.
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </motion.div>
  )
}
