import type { SessionUser } from "@/lib/auth"

/** What the dashboard shell needs about the signed-in user (serializable). */
export type ShellUser = {
  id: string
  name: string
  email: string
  image: string | null
  role: string
  sellerStatus: string | null
  isSuspended: boolean
}

export function toShellUser(user: SessionUser): ShellUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role: user.role ?? "user",
    sellerStatus: user.sellerStatus ?? null,
    isSuspended: Boolean(user.isSuspended),
  }
}

/** "Admin dashboard", "Seller dashboard" or "Buyer dashboard". */
export function workspaceLabel(user: Pick<ShellUser, "role">): string {
  switch (user.role) {
    case "admin":
      return "Admin dashboard"
    case "seller":
      return "Seller dashboard"
    default:
      return "Buyer dashboard"
  }
}
