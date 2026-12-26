import "server-only"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import type { SessionUser } from "@/lib/auth"
import { BECOME_SELLER_PATH } from "@/lib/seller-application"
import { SELLER_SUSPENDED_PATH } from "@/lib/seller"
import { getFreshSession } from "@/lib/session"
import type { UserRole } from "@/lib/validations/auth"

/**
 * Data access layer for page protection.
 *
 * Layouts don't re-render on client navigation and can't stop child pages
 * from rendering, so EVERY protected page calls one of these too (layouts
 * call them for the first load and for shell data). Each call is
 * deduplicated per request by React `cache`.
 *
 * The session is read from the database (not the 5-minute cookie cache), so
 * a ban or a role change made by an admin applies on the next request.
 */

const PATHNAME_HEADER = "x-bechedaw-pathname" // set by proxy.ts

async function loginRedirect(): Promise<never> {
  const destination = (await headers()).get(PATHNAME_HEADER) ?? "/dashboard"
  redirect(`/login?redirect=${encodeURIComponent(destination)}`)
}

/** Signed-in, not banned. Otherwise → /login or /unauthorized. */
export const requireUser = cache(async (): Promise<SessionUser> => {
  const session = await getFreshSession()
  if (!session) return loginRedirect()
  if (session.user.isBanned) redirect("/unauthorized?reason=suspended")
  return session.user
})

/** Signed-in with exactly this role. Wrong role → /unauthorized. */
export async function requireRole(role: UserRole): Promise<SessionUser> {
  const user = await requireUser()
  if (user.role !== role) redirect("/unauthorized")
  return user
}

/**
 * Seller whose application is approved. Pending or rejected sellers are
 * sent to their application (status, reason, re-apply) instead; sellers an
 * admin suspended are told their selling is paused.
 */
export async function requireApprovedSeller(): Promise<SessionUser> {
  const user = await requireRole("seller")
  if (user.sellerStatus !== "approved") redirect(BECOME_SELLER_PATH)
  if (user.isSuspended) redirect(SELLER_SUSPENDED_PATH)
  return user
}
