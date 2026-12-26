import type { UserRole } from "@/lib/validations/auth"

/**
 * Only same-site paths are allowed as a post-login destination, so
 * `?redirect=https://evil.example` or `//evil.example` can't be abused.
 */
export function safeRedirectPath(
  value: string | string[] | null | undefined
): string | null {
  const path = Array.isArray(value) ? value[0] : value
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null
  if (path.includes("\\") || /[\u0000-\u001f]/.test(path)) return null
  // Never bounce back into the auth pages themselves.
  if (/^\/(login|register)(\/|\?|$)/.test(path)) return null
  return path
}

/**
 * Readable text for the `?error=` BetterAuth adds when Google sign-in fails.
 * Only known codes map to fixed text; anything else gets a generic message
 * (the raw value comes from the URL, so it is never shown as-is).
 */
export function oauthErrorMessage(
  code: string | string[] | null | undefined
): string | null {
  const value = Array.isArray(code) ? code[0] : code
  if (!value) return null
  switch (value.toLowerCase()) {
    case "access_denied":
      return "Google sign-in was cancelled."
    case "account_not_linked":
    case "unable_to_link_account":
      return "This email already has a Bechedaw account. Log in with your password instead."
    case "state_mismatch":
    case "invalid_code":
    case "please_restart_the_process":
      return "Your Google sign-in expired. Please try again."
    case "forbidden":
    case "unable_to_create_session":
      return "We couldn't sign you in. If your account was suspended, contact support."
    default:
      return "Google sign-in didn't go through. Please try again."
  }
}

/** Home dashboard for a role. Pending sellers see their status screen there. */
export function dashboardPathFor(
  role: UserRole | string | null | undefined
): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin"
    case "seller":
      return "/dashboard/seller"
    default:
      return "/dashboard/user"
  }
}
