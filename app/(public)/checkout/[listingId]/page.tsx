import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Ban, PackageX, ShieldCheck, Store } from "lucide-react"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { ErrorState } from "@/components/error-state"
import { OrderItem } from "@/components/orders/order-item"
import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"
import { requireUser } from "@/lib/dal"
import { getListing } from "@/lib/data/listings"
import { getOrder } from "@/lib/data/orders"
import { formatPrice } from "@/lib/format"
import { isPurchasable, type ListingDetails } from "@/lib/listings"
import type { ShippingAddress } from "@/lib/orders"
import { SELLER_LISTINGS_PATH } from "@/lib/seller"

import { CheckoutForm } from "./_components/checkout-form"

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
}

function Blocked({
  icon,
  title,
  description,
  children,
}: {
  icon: typeof Ban
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <main className="flex flex-1 flex-col">
      <StatusMessage
        icon={icon}
        eyebrow="Checkout"
        title={title}
        description={description}
      >
        {children}
      </StatusMessage>
    </main>
  )
}

/**
 * Delivery details from an earlier unpaid order for this listing (`?order=`,
 * set when coming back from Stripe), or null to start from the profile.
 */
async function getSavedAddress(
  orderId: string | string[] | undefined,
  listingId: string
): Promise<ShippingAddress | null> {
  if (typeof orderId !== "string") return null
  try {
    const order = await getOrder(orderId)
    return order?.listing._id === listingId && order.status === "pending"
      ? order.shippingAddress
      : null
  } catch {
    return null
  }
}

export default async function CheckoutPage({
  params,
  searchParams,
}: PageProps<"/checkout/[listingId]">) {
  const user = await requireUser()
  const { listingId } = await params
  const { order: orderId } = await searchParams

  let listing: ListingDetails | null
  try {
    listing = await getListing(listingId)
  } catch (error) {
    console.error("[checkout] could not load listing:", error)
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6">
        <ErrorState
          title="We couldn’t load this item"
          description="The marketplace server didn’t respond, so checkout can’t start yet. Try again in a moment."
        />
      </main>
    )
  }
  if (!listing) notFound()

  const listingHref = `/listings/${listing._id}`

  // The API refuses all of these too; this explains why before the form.
  if (!isPurchasable(listing)) {
    return (
      <Blocked
        icon={PackageX}
        title="This item is no longer available"
        description={
          listing.status === "sold"
            ? "Someone else bought it first. Similar items may still be listed."
            : "It isn’t on sale right now, so it can’t be ordered."
        }
      >
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/listings" />}
        >
          Browse listings
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={listingHref} />}
        >
          View the listing
        </Button>
      </Blocked>
    )
  }

  if (listing.seller._id === user.id) {
    return (
      <Blocked
        icon={Store}
        title="This is your own listing"
        description="Sellers can’t buy their own items. Buyers will see a Buy now button on it instead."
      >
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href={SELLER_LISTINGS_PATH} />}
        >
          Manage your listings
        </Button>
      </Blocked>
    )
  }

  if (user.role === "admin") {
    return (
      <Blocked
        icon={Ban}
        title="Admin accounts can’t place orders"
        description="Sign in with a buyer account to purchase items on Bechedaw."
      >
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href={listingHref} />}
        >
          Back to the listing
        </Button>
      </Blocked>
    )
  }

  const sellerName = listing.seller.businessName || listing.seller.name
  const saved = await getSavedAddress(orderId, listing._id)

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Listings", href: "/listings" },
          { label: listing.title, href: listingHref },
          { label: "Checkout" },
        ]}
      />

      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Checkout</h1>
        <p className="text-muted-foreground">
          Tell us where to deliver it, then pay securely with Stripe.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-10">
        <aside
          aria-labelledby="order-summary-heading"
          className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1"
        >
          <h2 id="order-summary-heading" className="text-lg font-semibold">
            Order summary
          </h2>
          <OrderItem
            title={listing.title}
            image={listing.images[0]}
            price={listing.price}
            sellerName={sellerName}
            condition={listing.condition}
            href={listingHref}
          />
          <dl className="flex flex-col gap-2 border-t pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Item price</dt>
              <dd className="tabular-nums">{formatPrice(listing.price)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd>Arranged by the seller</dd>
            </div>
            <div className="flex justify-between gap-4 border-t pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="font-heading tabular-nums">
                {formatPrice(listing.price)}
              </dd>
            </div>
          </dl>
          <p className="flex items-start gap-2 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>
              You pay on Stripe’s secure page. Bechedaw never sees your card
              details.
            </span>
          </p>
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <CheckoutForm
            listingId={listing._id}
            price={listing.price}
            defaults={{
              fullName: saved?.fullName ?? user.name ?? "",
              phone: saved?.phone ?? user.phone ?? "",
              addressLine: saved?.addressLine ?? user.address ?? "",
              city: saved?.city ?? "",
              postalCode: saved?.postalCode ?? "",
              note: saved?.note ?? "",
            }}
          />
        </div>
      </div>
    </main>
  )
}
