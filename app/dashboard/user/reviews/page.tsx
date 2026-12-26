import { Suspense } from "react"
import type { Metadata } from "next"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { requireRole } from "@/lib/dal"
import { BUYER_HOME, parsePage } from "@/lib/orders"

import { ReviewsResults, ReviewsSkeleton } from "./_components/reviews-results"

export const metadata: Metadata = { title: "My reviews" }

export default async function MyReviewsPage({
  searchParams,
}: PageProps<"/dashboard/user/reviews">) {
  await requireRole("user")
  const page = parsePage((await searchParams).page)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: BUYER_HOME },
            { label: "My reviews" },
          ]}
        />
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">My reviews</h1>
          <p className="max-w-2xl text-muted-foreground">
            What you said about sellers you bought from. You can review each
            order once, after it’s delivered.
          </p>
        </div>
      </div>

      <Suspense key={page} fallback={<ReviewsSkeleton />}>
        <ReviewsResults page={page} />
      </Suspense>
    </div>
  )
}
