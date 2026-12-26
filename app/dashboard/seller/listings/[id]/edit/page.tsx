import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CircleAlert, Clock, Eye, PackageCheck } from "lucide-react"

import { ErrorState } from "@/components/error-state"
import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"
import { requireApprovedSeller } from "@/lib/dal"
import { getMyListing } from "@/lib/data/seller-listings"
import type { SellerListing } from "@/lib/listings"
import { SELLER_LISTINGS_PATH } from "@/lib/seller"
import { cn } from "@/lib/utils"

import { CategoryGate } from "../../_components/category-gate"
import { ListingEditorShell } from "../../_components/listing-editor-shell"
import { ListingForm } from "../../_components/listing-form"

export const metadata: Metadata = { title: "Edit listing" }

function StatusNotice({ listing }: { listing: SellerListing }) {
  const notice =
    listing.status === "pending"
      ? {
          icon: Clock,
          tone: "info",
          text: "This listing is waiting for review. You can still make changes; it keeps its place in the queue.",
        }
      : listing.status === "rejected"
        ? {
            icon: CircleAlert,
            tone: "warning",
            text: listing.rejectionReason
              ? `Our team didn’t approve this listing: “${listing.rejectionReason}” Fix it and resubmit for another review.`
              : "Our team didn’t approve this listing. Fix the details and resubmit for another review.",
          }
        : {
            icon: Eye,
            tone: "info",
            text: "This listing is live. Saving changes sends it back for review, and it’s hidden from buyers until it’s approved again.",
          }
  const Icon = notice.icon

  return (
    <p
      role={notice.tone === "warning" ? "alert" : undefined}
      className={cn(
        "flex max-w-3xl items-start gap-3 rounded-xl px-4 py-3 text-sm",
        notice.tone === "warning"
          ? "bg-destructive/10 text-destructive"
          : "bg-secondary text-secondary-foreground"
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{notice.text}</span>
    </p>
  )
}

export default async function EditListingPage({
  params,
}: PageProps<"/dashboard/seller/listings/[id]/edit">) {
  await requireApprovedSeller()
  const { id } = await params

  let listing: SellerListing | null
  try {
    listing = await getMyListing(id)
  } catch (error) {
    console.error("[seller] could not load listing:", error)
    return (
      <ErrorState
        title="We couldn’t load this listing"
        description="The marketplace server didn’t respond. Try again in a moment."
      />
    )
  }
  if (!listing) notFound()

  if (listing.status === "sold") {
    return (
      <StatusMessage
        icon={PackageCheck}
        eyebrow="Sold"
        title="Sold listings can’t be edited"
        description={`“${listing.title}” has been bought, so its details are locked to match the order.`}
      >
        <Button
          nativeButton={false}
          render={<Link href={SELLER_LISTINGS_PATH} />}
        >
          Back to my listings
        </Button>
      </StatusMessage>
    )
  }

  return (
    <ListingEditorShell
      title="Edit listing"
      description={listing.title}
      current="Edit listing"
      notice={<StatusNotice listing={listing} />}
    >
      <CategoryGate current={listing.category}>
        {(categories) => (
          <ListingForm categories={categories} listing={listing} />
        )}
      </CategoryGate>
    </ListingEditorShell>
  )
}
