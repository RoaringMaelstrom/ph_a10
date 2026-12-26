import type { Metadata } from "next"

import { ProfilePage } from "@/components/profile/profile-page"
import { requireRole } from "@/lib/dal"
import { ADMIN_HOME } from "@/lib/admin"

export const metadata: Metadata = { title: "Profile settings" }

export default async function AdminProfilePage() {
  const user = await requireRole("admin")
  return <ProfilePage user={user} dashboardHref={ADMIN_HOME} />
}
