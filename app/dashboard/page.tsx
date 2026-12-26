import { redirect } from "next/navigation"

import { dashboardPathFor } from "@/lib/auth-redirect"
import { requireUser } from "@/lib/dal"

// /dashboard has no content of its own: send each role to its home.
// (Also the landing URL after Google sign-in, where the role isn't known.)
export default async function DashboardIndexPage() {
  const user = await requireUser()
  redirect(dashboardPathFor(user.role))
}
