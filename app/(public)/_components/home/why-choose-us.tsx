import {
  BadgeCheck,
  Bot,
  CreditCard,
  ShieldCheck,
  Star,
  type LucideIcon,
} from "lucide-react"

import { Reveal } from "@/components/motion/reveal"

import { HomeSection, SectionHeader } from "./section-header"

const BENEFITS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    body: "Sellers apply with ID and business details, and our team approves them before they can list.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    body: "Every listing is reviewed before it goes live, and edited listings are checked again.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    body: "Checkout runs on Stripe. We never see or store your card number.",
  },
  {
    icon: Star,
    title: "Community Reviews",
    body: "Only buyers with a delivered order can review a seller, so ratings reflect real deals.",
  },
  {
    icon: Bot,
    title: "AI Shopping Assistant",
    body: "Ask our assistant to find items, compare options or explain a listing in plain words.",
  },
]

export function WhyChooseUs() {
  return (
    <HomeSection labelledBy="why-title" id="why-bechedaw">
      <SectionHeader
        id="why-title"
        eyebrow="Why Bechedaw.com"
        title="Why choose Bechedaw.com?"
        description="Buying second-hand should feel as safe as buying new. These are the checks we build in."
        align="center"
      />
      {/* Five equal cards: 2 + 2 + 1 on tablets and 3 + 2 on desktops, with
          the short row centred. */}
      <ul className="grid gap-5 sm:grid-cols-4 lg:grid-cols-6">
        {BENEFITS.map((benefit, index) => (
          <Reveal
            as="li"
            key={benefit.title}
            index={index}
            className="sm:col-span-2 sm:last:col-start-2 lg:last:col-start-auto lg:nth-4:col-start-2"
          >
            <div className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-6 shadow-card transition hover:shadow-card-hover motion-safe:hover:-translate-y-0.5">
              <span className="flex size-12 items-center justify-center rounded-xl bg-highlight/20 text-highlight-foreground dark:bg-highlight/15 dark:text-highlight">
                <benefit.icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold">{benefit.title}</h3>
              <p className="text-sm text-pretty text-muted-foreground">
                {benefit.body}
              </p>
            </div>
          </Reveal>
        ))}
      </ul>
    </HomeSection>
  )
}
