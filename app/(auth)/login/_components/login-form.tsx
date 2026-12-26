"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { AlertCircle, Loader2 } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"

import { GoogleButton } from "@/components/auth/google-button"
import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { signIn } from "@/lib/auth-client"
import { dashboardPathFor } from "@/lib/auth-redirect"
import {
  loginFormSchema,
  type LoginFormInput,
  type LoginFormValues,
} from "@/lib/validations/auth"

const INVALID_CREDENTIALS = "INVALID_EMAIL_OR_PASSWORD"

export function LoginForm({
  redirectTo,
  googleEnabled,
  oauthError,
}: {
  redirectTo: string | null
  googleEnabled: boolean
  oauthError: string | null
}) {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = React.useState<"idle" | "signing-in" | "done">(
    "idle"
  )
  const busy = phase !== "idle"

  const form = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "", rememberMe: true },
  })

  async function onSubmit(values: LoginFormValues) {
    setPhase("signing-in")

    const { data, error } = await signIn.email({
      email: values.email,
      password: values.password,
      rememberMe: values.rememberMe,
    })

    if (error || !data) {
      setPhase("idle")
      if (error?.code === INVALID_CREDENTIALS || error?.status === 401) {
        form.setError("password", {
          message: "Email or password is incorrect",
        })
        form.setFocus("password")
        toast.error("Email or password is incorrect")
      } else if (error?.status === 403) {
        // e.g. a banned account (blocked by the session.create hook).
        toast.error(error.message ?? "This account can't sign in right now")
      } else if (error?.status === 429) {
        toast.error("Too many attempts. Wait a minute and try again.")
      } else {
        toast.error(error?.message ?? "We couldn't log you in. Try again.")
      }
      return
    }

    setPhase("done")
    toast.success(`Welcome back, ${data.user.name.split(/\s+/)[0]}!`)
    router.replace(redirectTo ?? dashboardPathFor(data.user.role))
    router.refresh()
  }

  const registerHref = redirectTo
    ? `/register?redirect=${encodeURIComponent(redirectTo)}`
    : "/register"
  const loginErrorURL = redirectTo
    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
    : "/login"

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto flex w-full max-w-md flex-col gap-8"
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold sm:text-4xl">Welcome back</h1>
        <p className="text-muted-foreground">
          New to Bechedaw?{" "}
          <Link
            href={registerHref}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </header>

      {oauthError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{oauthError}</p>
        </div>
      )}

      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          {googleEnabled && (
            <>
              <Field>
                <GoogleButton
                  callbackURL={redirectTo ?? "/dashboard"}
                  errorCallbackURL={loginErrorURL}
                  disabled={busy}
                />
              </Field>
              <FieldSeparator>or log in with email</FieldSeparator>
            </>
          )}

          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="login-email"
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

          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <PasswordInput
                  {...field}
                  id="login-password"
                  autoComplete="current-password"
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
            name="rememberMe"
            render={({ field }) => (
              <Field orientation="horizontal">
                <Checkbox
                  id="login-remember"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                  disabled={busy}
                />
                <FieldLabel htmlFor="login-remember" className="font-normal">
                  Keep me logged in on this device
                </FieldLabel>
              </Field>
            )}
          />

          <Field>
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                  {phase === "done" ? "Taking you in…" : "Logging in…"}
                </>
              ) : (
                "Log in"
              )}
            </Button>
          </Field>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Want to sell your things?{" "}
        <Link
          href="/register?type=sell"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Register as a seller
        </Link>
      </p>
    </motion.div>
  )
}
