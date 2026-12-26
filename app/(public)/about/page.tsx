import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  Leaf,
  MessageSquareHeart,
  PackageCheck,
  Search,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Bechedaw.com is a community marketplace for pre-owned goods, built on verified sellers, moderated listings, secure payments and honest reviews.",
}

const PILLARS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    body: "Every seller applies with ID and is approved by our team before they can list a single item.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated listings",
    body: "Listings are reviewed before they go live, and edited listings are checked again.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    body: "Payments go through Stripe. We never see or store your card details.",
  },
  {
    icon: Star,
    title: "Honest reviews",
    body: "Only buyers who completed a purchase can review a seller, so ratings reflect real deals.",
  },
]

const STEPS: {
  title: string
  icon: LucideIcon
  steps: { title: string; body: string }[]
}[] = [
  {
    title: "Buying",
    icon: Search,
    steps: [
      {
        title: "Find it",
        body: "Search and filter by category, price, condition and location.",
      },
      {
        title: "Check the seller",
        body: "See their rating and reviews from past buyers before you commit.",
      },
      {
        title: "Pay securely",
        body: "Check out with Stripe and follow your order from confirmed to delivered.",
      },
      {
        title: "Leave a review",
        body: "Rate the seller once your order arrives to help the next buyer.",
      },
    ],
  },
  {
    title: "Selling",
    icon: Store,
    steps: [
      {
        title: "Apply once",
        body: "Register as a seller and submit your application for approval.",
      },
      {
        title: "List your items",
        body: "Add photos, a fair price and an honest description of the condition.",
      },
      {
        title: "Get approved",
        body: "Our team checks each listing so buyers can trust what they see.",
      },
      {
        title: "Sell and ship",
        body: "Manage orders from your dashboard and build your reputation.",
      },
    ],
  },
]

const VALUES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Leaf,
    title: "Reuse over waste",
    body: "A phone, sofa or bicycle sold again is one less thing in a landfill.",
  },
  {
    icon: Users,
    title: "Community first",
    body: "We connect neighbours, students and families who want fair prices.",
  },
  {
    icon: MessageSquareHeart,
    title: "Fair to both sides",
    body: "Clear rules protect buyers and sellers alike, and our team steps in when needed.",
  },
]

export default function AboutPage() {
  return (
    <main className="flex w-full flex-col">
      {/* Hero */}
      <section className="border-b bg-secondary/40">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-24">
          <PageHeader
            eyebrow="About Bechedaw"
            title="Giving good things a second home"
            description="Bechedaw (from the Bangla বেচে দাও, “sell it”) is a community marketplace where people buy and sell pre-owned goods with confidence. We built it because buying second-hand shouldn't feel like a gamble."
          >
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                size="lg"
                render={<Link href="/listings" />}
                nativeButton={false}
              >
                Browse listings
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/register?type=sell" />}
                nativeButton={false}
              >
                Start selling
              </Button>
            </div>
          </PageHeader>

          <div className="grid grid-cols-2 gap-4" aria-hidden="true">
            {[
              {
                icon: Tag,
                label: "Fair prices",
                tone: "bg-highlight text-highlight-foreground",
              },
              { icon: PackageCheck, label: "Tracked orders", tone: "bg-card" },
              { icon: BadgeCheck, label: "Verified sellers", tone: "bg-card" },
              {
                icon: Leaf,
                label: "Less waste",
                tone: "bg-primary text-primary-foreground",
              },
            ].map(({ icon: Icon, label, tone }, index) => (
              <div
                key={label}
                className={`flex aspect-square flex-col justify-between rounded-2xl p-5 shadow-card ${tone} ${index % 2 === 1 ? "translate-y-6" : ""}`}
              >
                <Icon className="size-8" />
                <span className="font-heading text-lg font-semibold">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust pillars */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mb-10 flex max-w-2xl flex-col gap-3">
          <h2 className="text-3xl font-bold">Trust, built in</h2>
          <p className="text-muted-foreground">
            Classified sites leave you to work out who to trust. Bechedaw puts
            checks at every step, from who can sell to how money changes hands.
          </p>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="flex flex-col gap-3 rounded-2xl border bg-card p-6 shadow-card"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section className="border-y bg-muted/40">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="mb-10 text-3xl font-bold">How it works</h2>
          <div className="grid gap-8 lg:grid-cols-2">
            {STEPS.map(({ title, icon: Icon, steps }) => (
              <div
                key={title}
                className="rounded-2xl border bg-card p-6 sm:p-8"
              >
                <h3 className="mb-6 flex items-center gap-3 text-xl font-semibold">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  {title}
                </h3>
                <ol className="flex flex-col gap-5">
                  {steps.map((step, index) => (
                    <li key={step.title} className="flex gap-4">
                      <span
                        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-highlight text-sm font-bold text-highlight-foreground"
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <p className="font-medium">{step.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {step.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="mb-10 text-3xl font-bold">What we care about</h2>
        <ul className="grid gap-8 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-4">
              <Icon
                className="mt-1 size-6 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:pb-24">
        <div className="flex flex-col items-start gap-6 rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-xl flex-col gap-2">
            <h2 className="text-3xl font-bold">Have something to sell?</h2>
            <p className="text-primary-foreground/80">
              Turn the things you no longer use into cash, and help someone
              nearby find exactly what they need.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              variant="secondary"
              render={<Link href="/register?type=sell" />}
              nativeButton={false}
            >
              Become a seller
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              render={<Link href="/contact" />}
              nativeButton={false}
            >
              Talk to us
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}
