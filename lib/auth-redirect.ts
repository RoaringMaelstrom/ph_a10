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
