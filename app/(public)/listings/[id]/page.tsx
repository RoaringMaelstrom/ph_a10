import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { format, formatDistanceToNowStrict } from "date-fns"
import {
  CalendarDays,
  Eye,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react"

import { Breadcrumbs } from "@/components/breadcrumbs"
import { ErrorState } from "@/components/error-state"
import { ConditionBadge } from "@/components/listings/condition-badge"
import { ListingGallery } from "@/components/listings/listing-gallery"
import { PriceTag } from "@/components/listings/price-tag"
import { SellerCard } from "@/components/listings/seller-card"
import { Badge } from "@/components/ui/badge"
import { getListing } from "@/lib/data/listings"
import { formatNumber } from "@/lib/format"
import {
  categoryPath,
  conditionHint,
  conditionLabel,
  type ListingDetails,
} from "@/lib/listings"
import { getSession } from "@/lib/session"
import { SITE } from "@/lib/site"

import { ListingActions, type Viewer } from "./_components/listing-actions"
import {
  RelatedListings,
  RelatedListingsSkeleton,
} from "./_components/related-listings"

function summarize(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, " ").trim()
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat
}

export async function generateMetadata({
  params,
}: PageProps<"/listings/[id]">): Promise<Metadata> {
  const { id } = await params
  let listing: ListingDetails | null
  try {
    listing = await getListing(id)
  } catch {
    return { title: "Listing" }
  }
  if (!listing) return { title: "Listing not found" }

  const description = summarize(listing.description)
  return {
    title: listing.title,
    description,
    openGraph: {
      title: listing.title,
      description,
      images: listing.images.slice(0, 1),
    },
  }
}

const TRUST_POINTS = [
  {
    icon: LockKeyhole,
    title: "Secure checkout",
    text: "Pay by card through Stripe. The seller never sees your card details.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed listing",
    text: "Our team checks every listing before it goes live.",
  },
  {
    icon: Truck,
    title: "Track your order",
    text: "Follow it from payment to delivery in your dashboard.",
  },
]

export default async function ListingDetailsPage({
  params,
}: PageProps<"/listings/[id]">) {
  const { id } = await params

  let listing: ListingDetails | null
  try {
    listing = await getListing(id)
  } catch (error) {
    console.error("[listing] could not load listing:", error)
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Listings", href: "/listings" },
            { label: "Listing" },
          ]}
        />
        <ErrorState
          title="We couldn’t load this listing"
          description="The marketplace server didn’t respond. Try again in a moment."
        />
      </main>
    )
  }
  if (!listing) notFound()

  const session = await getSession()
  const viewer: Viewer = session
    ? { id: session.user.id, role: session.user.role ?? "user" }
    : null

  const createdAt = new Date(listing.createdAt)
  const views = listing.views ?? 0

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: summarize(listing.description, 500),
    image: listing.images,
    itemCondition:
      listing.condition === "new"
        ? "https://schema.org/NewCondition"
        : listing.condition === "refurbished"
          ? "https://schema.org/RefurbishedCondition"
          : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      price: listing.price,
      priceCurrency: "BDT",
      availability:
        listing.status === "sold"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/InStock",
      seller: {
        "@type": "Person",
        name: listing.seller.businessName || listing.seller.name,
      },
    },
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12">
      <script
        type="application/ld+json"
        // JSON.stringify doesn't escape "<", so a title can't close the tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Listings", href: "/listings" },
          ...(listing.category
            ? [
                {
                  label: listing.category.name,
                  href: categoryPath(listing.category.slug),
                },
              ]
            : []),
          { label: listing.title },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-w-0 lg:col-start-1">
          <ListingGallery images={listing.images} title={listing.title} />
        </div>

        <aside
          aria-label="Listing summary"
          className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <div className="flex flex-col gap-5 lg:sticky lg:top-24">
            <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <ConditionBadge condition={listing.condition} />
                {listing.isFeatured && (
                  <Badge className="bg-highlight text-highlight-foreground">
                    <Sparkles aria-hidden="true" />
                    Featured
                  </Badge>
                )}
                {listing.status === "sold" && (
                  <Badge variant="destructive">Sold</Badge>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {listing.category && (
                  <p className="text-sm font-semibold tracking-wide text-primary uppercase">
                    {listing.category.name}
                  </p>
                )}
                <h1 className="text-2xl font-bold text-balance break-words sm:text-3xl">
                  {listing.title}
                </h1>
              </div>

              <PriceTag amount={listing.price} className="text-3xl" />

              <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden="true" />
                  {listing.location}
                </li>
                <li className="flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  <time
                    dateTime={listing.createdAt}
                    title={format(createdAt, "d MMMM yyyy")}
                  >
                    Listed {formatDistanceToNowStrict(createdAt)} ago
                  </time>
                </li>
                <li className="flex items-center gap-1.5">
                  <Eye className="size-4" aria-hidden="true" />
                  {formatNumber(views)} {views === 1 ? "view" : "views"}
                </li>
              </ul>

              <ListingActions listing={listing} viewer={viewer} />
            </div>

            <SellerCard seller={listing.seller} />

            <ul className="flex flex-col gap-3 rounded-2xl bg-secondary/60 p-5">
              {TRUST_POINTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <Icon
                    className="mt-0.5 size-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-8 lg:col-start-1">
          <section
            aria-labelledby="description-heading"
            className="flex flex-col gap-3"
          >
            <h2 id="description-heading" className="text-xl font-bold">
              Description
            </h2>
            <p className="leading-relaxed break-words whitespace-pre-line text-foreground/90">
              {listing.description}
            </p>
          </section>

          <section
            aria-labelledby="details-heading"
            className="flex flex-col gap-3"
          >
            <h2 id="details-heading" className="text-xl font-bold">
              Item details
            </h2>
            <dl className="grid overflow-hidden rounded-2xl border sm:grid-cols-2">
              {[
                {
                  term: "Condition",
                  value: (
                    <>
                      {conditionLabel(listing.condition)}
                      <span className="block text-sm font-normal text-muted-foreground">
                        {conditionHint(listing.condition)}
                      </span>
                    </>
                  ),
                },
                {
                  term: "Category",
                  value: listing.category?.name ?? "Uncategorized",
                },
                { term: "Location", value: listing.location },
                {
                  term: "Listed on",
                  value: format(createdAt, "d MMMM yyyy"),
                },
              ].map(({ term, value }) => (
                <div
                  key={term}
                  className="flex flex-col gap-1 border-b p-4 last:border-b-0 sm:odd:border-r sm:[&:nth-last-child(-n+2)]:border-b-0"
                >
                  <dt className="text-sm text-muted-foreground">{term}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm text-muted-foreground">
              Spotted a problem with this listing?{" "}
              <a
                href={`mailto:${SITE.contact.email}?subject=${encodeURIComponent(`Report listing ${listing._id}`)}`}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Report it
              </a>
            </p>
          </section>
        </div>
      </div>

      <Suspense fallback={<RelatedListingsSkeleton />}>
        <RelatedListings listing={listing} />
      </Suspense>
    </main>
  )
}
