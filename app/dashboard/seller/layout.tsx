import { requireRole } from "@/lib/dal"

// Any seller may enter /dashboard/seller/*. The seller tools themselves call
// requireApprovedSeller(), which sends pending/rejected sellers to /status.
export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("seller")
  return children
}
