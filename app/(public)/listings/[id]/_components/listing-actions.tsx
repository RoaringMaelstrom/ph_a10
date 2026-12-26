import Link from "next/link"
import { Info, ShoppingBag } from "lucide-react"

import { WishlistButton } from "@/components/listings/wishlist-button"
import { Button } from "@/components/ui/button"
import { isPurchasable, type ListingDetails } from "@/lib/listings"
import { checkoutPath } from "@/lib/orders"
import { SELLER_LISTINGS_PATH } from "@/lib/seller"
import type { UserRole } from "@/lib/validations/auth"

export type Viewer = { id: string; role: UserRole } | null

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

/**
 * Buy Now + Save. What shows depends on who is looking: a seller can't buy
 * their own listing and admins don't buy at all. The API enforces the same
 * rules; this only avoids offering a button that would be refused.
 */
export function ListingActions({
  listing,
  viewer,
}: {
  listing: ListingDetails
  viewer: Viewer
}) {
  if (listing.status === "sold") {
    return (
      <div className="flex flex-col gap-3">
        <Button size="lg" className="h-11 w-full text-base" disabled>
          Sold
        </Button>
        <Notice>
          This item has already found a new home.{" "}
          {listing.category && (
            <Link
              href={`/categories/${listing.category.slug}`}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              See similar listings
            </Link>
          )}
        </Notice>
      </div>
    )
  }

  if (viewer?.id === listing.seller._id) {
    return (
      <div className="flex flex-col gap-3">
        <Notice>This is your listing, so you can’t buy it.</Notice>
        <Button
          size="lg"
          variant="outline"
          className="h-11 w-full"
          nativeButton={false}
          render={<Link href={SELLER_LISTINGS_PATH} />}
        >
          Manage your listings
        </Button>
      </div>
    )
  }

  if (viewer?.role === "admin") {
    return (
      <Notice>
        You’re signed in as an admin. Admin accounts can review listings but
        can’t buy or save them.
      </Notice>
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
      {isPurchasable(listing) && (
        <Button
          size="lg"
          className="h-11 flex-1 text-base"
          nativeButton={false}
          render={<Link href={checkoutPath(listing._id)} prefetch={false} />}
        >
          <ShoppingBag data-icon="inline-start" aria-hidden="true" />
          Buy now
        </Button>
      )}
      <WishlistButton
        listingId={listing._id}
        signedIn={viewer !== null}
        className="h-11 sm:w-32 lg:w-auto xl:w-32"
      />
    </div>
  )
}
