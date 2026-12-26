import { requireRole } from "@/lib/dal"

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("user")
  return children
}
