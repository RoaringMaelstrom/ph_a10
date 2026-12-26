import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import type { auth } from "@/lib/auth"
import type { SignUpBody } from "@/lib/validations/auth"

/** Paths that change who is signed in, so a cached API token must be dropped. */
const IDENTITY_CHANGING_PATHS = [
  "/sign-in",
  "/sign-up",
  "/sign-out",
  "/callback",
  "/revoke",
]

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL,
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
  fetchOptions: {
    onResponse(context) {
      const url = context.request.url.toString()
      if (IDENTITY_CHANGING_PATHS.some((path) => url.includes(path))) {
        clearAuthTokenCache()
      }
    },
  },
})

export const { useSession, signIn, signUp, signOut } = authClient

/**
 * Email sign-up with the Buy/Sell choice. `accountType` is not a stored user
 * field (the server's user.create hook maps it to role + sellerStatus), so
 * BetterAuth's inferred body type doesn't list it.
 */
export function signUpWithEmail(body: SignUpBody) {
  type Body = Parameters<typeof authClient.signUp.email>[0]
  const payload: Body & Pick<SignUpBody, "accountType"> = {
    name: body.name,
    email: body.email,
    password: body.password,
    image: body.image ?? undefined,
    accountType: body.accountType,
  }
  return authClient.signUp.email(payload)
}

/* ------------------------------------------------------------------ */
/* JWT for the Express API                                             */
/* ------------------------------------------------------------------ */

/** Refresh this long before the token actually expires. */
const EXPIRY_SKEW_MS = 30 * 1000

let cachedToken: { value: string; expiresAt: number } | null = null
let inflight: Promise<string | null> | null = null

function readExpiry(token: string): number {
  try {
    const payload = token.split(".")[1] ?? ""
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    const { exp } = JSON.parse(json) as { exp?: number }
    return typeof exp === "number" ? exp * 1000 : 0
  } catch {
    return 0
  }
}

export function clearAuthTokenCache() {
  cachedToken = null
  inflight = null
}

/**
 * Returns a BetterAuth-signed JWT for `Authorization: Bearer`, or null when
 * signed out. Cached until shortly before expiry; concurrent callers share
 * one request.
 */
export async function getAuthToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt - EXPIRY_SKEW_MS > Date.now()) {
    return cachedToken.value
  }

  inflight ??= authClient
    .token()
    .then(({ data }) => {
      const token = data?.token ?? null
      cachedToken = token
        ? { value: token, expiresAt: readExpiry(token) }
        : null
      return token
    })
    .catch(() => null)
    .finally(() => {
      inflight = null
    })

  return inflight
}
