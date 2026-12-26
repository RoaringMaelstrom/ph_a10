import type { Metadata } from "next"

import { ProfilePage } from "@/components/profile/profile-page"
import { requireRole } from "@/lib/dal"
import { BUYER_HOME } from "@/lib/orders"

export const metadata: Metadata = { title: "Profile settings" }

export default async function UserProfilePage() {
  const user = await requireRole("user")
  return <ProfilePage user={user} dashboardHref={BUYER_HOME} />
}
