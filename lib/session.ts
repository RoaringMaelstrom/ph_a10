import "server-only"

import { headers } from "next/headers"
import { cache } from "react"

import { auth } from "@/lib/auth"

/**
 * Current session in Server Components, layouts and route handlers.
 * Wrapped in React `cache` so one render asks BetterAuth only once.
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() })
})

/**
 * Same session, but read from the database instead of the 5-minute cookie
 * cache. Use it after a role change or where a ban must apply immediately.
 */
export const getFreshSession = cache(async () => {
  return auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  })
})

/**
 * JWT for calling the Express API from the server, e.g.
 * `api.get("/users/me", { auth: await getApiToken() ?? undefined })`.
 * Returns null when there is no signed-in user.
 */
export const getApiToken = cache(async (): Promise<string | null> => {
  try {
    const { token } = await auth.api.getToken({ headers: await headers() })
    return token ?? null
  } catch {
    return null
  }
})
