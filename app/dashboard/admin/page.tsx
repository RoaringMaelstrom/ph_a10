import type { Metadata } from "next"
import { ShieldCheck } from "lucide-react"

import { requireRole } from "@/lib/dal"

import { OverviewPlaceholder } from "../_components/overview-placeholder"

export const metadata: Metadata = { title: "Admin overview" }

export default async function AdminDashboardPage() {
  const user = await requireRole("admin")

  return (
    <OverviewPlaceholder
      icon={ShieldCheck}
      eyebrow="Admin dashboard"
      title={`Welcome, ${user.name.split(/\s+/)[0]}`}
      description="Review sellers and listings, manage users and categories, and watch platform activity."
    />
  )
}
