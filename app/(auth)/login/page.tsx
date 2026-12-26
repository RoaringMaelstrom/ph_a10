import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { googleAuthEnabled } from "@/lib/auth"
import {
  dashboardPathFor,
  oauthErrorMessage,
  safeRedirectPath,
} from "@/lib/auth-redirect"
import { getSession } from "@/lib/session"

import { LoginForm } from "./_components/login-form"

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to Bechedaw.com to track orders, manage your listings and more.",
}

export default async function LoginPage(props: PageProps<"/login">) {
  const { redirect: redirectParam, error } = await props.searchParams
  const redirectTo = safeRedirectPath(redirectParam)

  // The session cookie is first-party and checked on the server, so a
  // signed-in user (including after a refresh) never sees this page.
  const session = await getSession()
  if (session) {
    redirect(redirectTo ?? dashboardPathFor(session.user.role))
  }

  return (
    <LoginForm
      redirectTo={redirectTo}
      googleEnabled={googleAuthEnabled}
      oauthError={oauthErrorMessage(error)}
    />
  )
}
