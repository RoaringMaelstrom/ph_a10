import type { Metadata } from "next"

import { ProfilePage } from "@/components/profile/profile-page"
import { requireRole } from "@/lib/dal"
import { SELLER_HOME } from "@/lib/seller"

export const metadata: Metadata = { title: "Profile settings" }

export default async function SellerProfilePage() {
  const user = await requireRole("seller")
  return <ProfilePage user={user} dashboardHref={SELLER_HOME} />
}
