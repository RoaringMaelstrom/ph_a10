"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { signIn } from "@/lib/auth-client"

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </svg>
  )
}

/**
 * Starts Google sign-in. BetterAuth sends the browser to Google and back to
 * `callbackURL`; failures come back to `errorCallbackURL` with `?error=`.
 * New Google accounts are created as buyers.
 */
export function GoogleButton({
  callbackURL,
  errorCallbackURL,
  label = "Continue with Google",
  disabled,
}: {
  callbackURL: string
  errorCallbackURL: string
  label?: string
  disabled?: boolean
}) {
  const [pending, setPending] = React.useState(false)

  async function handleClick() {
    setPending(true)
    const { error } = await signIn.social({
      provider: "google",
      callbackURL,
      newUserCallbackURL: callbackURL,
      errorCallbackURL,
    })
    // On success the page is already navigating to Google.
    if (error) {
      setPending(false)
      toast.error(error.message ?? "Couldn't start Google sign-in")
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={handleClick}
      disabled={disabled || pending}
    >
      {pending ? (
        <Loader2 className="animate-spin" data-icon="inline-start" />
      ) : (
        <GoogleLogo />
      )}
      {pending ? "Opening Google…" : label}
    </Button>
  )
}
