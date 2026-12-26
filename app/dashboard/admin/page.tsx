import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ClipboardCheck, ReceiptText, Store } from "lucide-react"

import {
  OverviewHeader,
  OverviewSkeleton,
} from "@/components/stats/overview-sections"
import { Button } from "@/components/ui/button"
import {
  ADMIN_LISTINGS_PATH,
  ADMIN_ORDERS_PATH,
  ADMIN_SELLERS_PATH,
} from "@/lib/admin"
import { requireRole } from "@/lib/dal"

import { AdminOverview } from "./_components/admin-overview"

export const metadata: Metadata = { title: "Admin overview" }

export default async function AdminDashboardPage() {
  const user = await requireRole("admin")

  return (
    <div className="flex flex-col gap-8">
      <OverviewHeader
        eyebrow="Admin dashboard"
        title={`Welcome, ${user.name.split(/\s+/)[0]}`}
        description="How the marketplace is doing, and what needs your attention."
      >
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href={ADMIN_LISTINGS_PATH} />}
        >
          <ClipboardCheck data-icon="inline-start" />
          Review listings
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={ADMIN_SELLERS_PATH} />}
        >
          <Store data-icon="inline-start" />
          Seller applications
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={ADMIN_ORDERS_PATH} />}
        >
          <ReceiptText data-icon="inline-start" />
          Orders
        </Button>
      </OverviewHeader>

      <Suspense fallback={<OverviewSkeleton tiles={6} rows={[2, 1, 2, 1]} />}>
        <AdminOverview />
      </Suspense>
    </div>
  )
}
