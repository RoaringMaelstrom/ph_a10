import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CircleCheck,
  MapPin,
  Sofa,
  Store,
} from "lucide-react"

import { CategoryIcon } from "@/components/categories/category-icon"
import { ConditionBadge } from "@/components/listings/condition-badge"
import { RatingStars } from "@/components/listings/rating-stars"
import { Reveal } from "@/components/motion/reveal"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

const HIGHLIGHTS = [
  "Free to browse",
  "Secure Stripe checkout",
  "Reviews from real buyers",
]

/** The six main categories, drawn as tiles. Accent tiles sit diagonally. */
const TILES: { name: string; slug: string; tone: string }[] = [
  {
    name: "Electronics",
    slug: "electronics",
    tone: "border bg-card text-primary",
  },
  {
    name: "Furniture",
    slug: "furniture",
    tone: "bg-primary text-primary-foreground",
  },
  { name: "Vehicles", slug: "vehicles", tone: "border bg-card text-primary" },
  {
    name: "Books",
    slug: "books",
    tone: "bg-highlight text-highlight-foreground",
  },
  { name: "Fashion", slug: "fashion", tone: "border bg-card text-primary" },
  {
    name: "Home Appliances",
    slug: "home-appliances",
    tone: "border bg-card text-primary",
  },
]

export function Hero({ sellHref }: { sellHref: string }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-14 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:py-24">
        <div className="flex flex-col items-start gap-6">
          <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm font-medium text-secondary-foreground shadow-card">
            <BadgeCheck className="size-4 text-primary" aria-hidden="true" />
            Verified sellers, reviewed listings
          </p>
          <h1
            id="hero-title"
            className="text-4xl leading-[1.08] font-extrabold sm:text-5xl lg:text-6xl"
          >
            Buy and sell pre-owned goods with people you{" "}
            <span className="text-primary">can trust</span>
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            Bechedaw.com connects buyers with verified sellers across
            Bangladesh. Our team checks every listing before it goes live,
            payments run through Stripe and only real buyers can leave reviews.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button
              size="lg"
              className="h-11 px-5 text-base"
              nativeButton={false}
              render={<Link href={sellHref} />}
            >
              <Store data-icon="inline-start" aria-hidden="true" />
              Start Selling
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 px-5 text-base"
              nativeButton={false}
              render={<Link href="/listings" />}
            >
              Explore Listings
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CircleCheck
                  className="size-4 text-success"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  )
}

/**
 * Illustration of the marketplace: category tiles with a sample listing,
 * a verified-seller badge and a rating floating over them. On phones the
 * listing sits under the tiles so it does not cover a label.
 */
function HeroVisual() {
  return (
    <div
      role="img"
      aria-label="Pre-owned electronics, furniture, vehicles, books, fashion and home appliances from verified sellers"
      className="relative mx-auto mb-14 w-full max-w-md sm:mb-0 sm:max-w-lg lg:max-w-none"
    >
      <div className="grid grid-cols-3 gap-3 rounded-3xl border bg-secondary/70 p-3 sm:gap-4 sm:p-4 dark:bg-secondary/40">
        {TILES.map((tile, index) => (
          <Reveal key={tile.slug} index={index} y={12}>
            <div
              className={cn(
                "flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl px-2 text-center shadow-card sm:gap-3",
                tile.tone
              )}
            >
              <CategoryIcon
                slug={tile.slug}
                className="size-8 sm:size-11"
                strokeWidth={1.5}
              />
              <span className="text-xs leading-tight font-semibold sm:text-sm">
                {tile.name}
              </span>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal
        delay={0.3}
        className="absolute -top-4 right-3 sm:-right-4 lg:-right-6"
      >
        <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-sm font-semibold shadow-card-hover">
          <BadgeCheck className="size-4 text-success" aria-hidden="true" />
          Verified seller
        </div>
      </Reveal>

      <Reveal
        delay={0.4}
        className="absolute top-full left-3 -mt-5 w-60 sm:top-auto sm:-bottom-8 sm:-left-6 sm:mt-0 lg:-left-10"
      >
        <div className="flex gap-3 rounded-2xl border bg-card p-3 shadow-card-hover">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <Sofa className="size-7" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate text-sm font-semibold">
              Teak study desk
            </span>
            <span className="flex items-center gap-2">
              <span className="font-heading text-base font-bold tabular-nums">
                {formatPrice(6500)}
              </span>
              <ConditionBadge condition="like-new" />
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" aria-hidden="true" />
              Dhanmondi, Dhaka
            </span>
          </div>
        </div>
      </Reveal>

      <Reveal
        delay={0.5}
        className="absolute right-3 -bottom-5 hidden sm:right-0 sm:block lg:-right-4"
      >
        <div className="flex flex-col gap-1 rounded-2xl border bg-card px-3 py-2.5 shadow-card-hover">
          <RatingStars value={5} />
          <span className="text-xs font-medium text-muted-foreground">
            Rated by real buyers
          </span>
        </div>
      </Reveal>
    </div>
  )
}
