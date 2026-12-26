import type { Metadata } from "next"

import { BrowseListings } from "@/components/listings/browse/browse-listings"
import { PageHeader } from "@/components/page-header"
import { parseListingFilters } from "@/lib/listings"

const DESCRIPTION =
  "Browse pre-owned phones, furniture, bikes and more from verified sellers across Bangladesh. Filter by category, price, condition and location."

export async function generateMetadata({
  searchParams,
}: PageProps<"/listings">): Promise<Metadata> {
  const { q } = parseListingFilters(await searchParams)
  return {
    title: q ? `Results for “${q}”` : "Browse listings",
    description: DESCRIPTION,
  }
}

export default async function ListingsPage({
  searchParams,
}: PageProps<"/listings">) {
  const filters = parseListingFilters(await searchParams)

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <PageHeader
        eyebrow="Marketplace"
        title={filters.q ? <>Results for “{filters.q}”</> : "Browse listings"}
        description="Pre-owned finds from verified sellers across Bangladesh. Every listing is reviewed by our team before it goes live."
        className="[&_h1]:break-words"
      />
      <BrowseListings filters={filters} />
    </main>
  )
}
