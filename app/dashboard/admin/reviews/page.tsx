import { Suspense } from "react"
import type { Metadata } from "next"

import { TableSkeleton } from "@/components/table-skeleton"
import { parseAdminPage } from "@/lib/admin"
import { requireRole } from "@/lib/dal"

import { AdminPageHeader } from "../_components/admin-page-header"
import { ReviewsResults } from "./_components/reviews-results"

export const metadata: Metadata = { title: "Reviews" }

export default async function AdminReviewsPage({
  searchParams,
}: PageProps<"/dashboard/admin/reviews">) {
  await requireRole("admin")
  const page = parseAdminPage(await searchParams)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Reviews"
        description="What buyers said about sellers, newest first. Remove reviews that are abusive or fraudulent."
      />
      <Suspense key={page} fallback={<TableSkeleton />}>
        <ReviewsResults page={page} />
      </Suspense>
    </div>
  )
}
