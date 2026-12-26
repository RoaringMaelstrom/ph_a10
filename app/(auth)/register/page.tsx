import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { googleAuthEnabled } from "@/lib/auth"
import { dashboardPathFor, safeRedirectPath } from "@/lib/auth-redirect"
import { getSession } from "@/lib/session"

import { RegisterForm } from "./_components/register-form"

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Join Bechedaw.com to buy pre-owned goods from verified sellers, or apply to sell your own.",
}

export default async function RegisterPage(props: PageProps<"/register">) {
  const { redirect: redirectParam, type } = await props.searchParams
  const redirectTo = safeRedirectPath(redirectParam)

  // Already signed in: there's nothing to register.
  const session = await getSession()
  if (session) {
    redirect(redirectTo ?? dashboardPathFor(session.user.role))
  }

  // `/register?type=sell` preselects selling (e.g. from "Start Selling").
  const defaultAccountType = type === "sell" ? "sell" : "buy"

  return (
    <RegisterForm
      redirectTo={redirectTo}
      defaultAccountType={defaultAccountType}
      googleEnabled={googleAuthEnabled}
    />
  )
}
