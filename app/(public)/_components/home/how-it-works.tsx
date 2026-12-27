import {
  CreditCard,
  PackageCheck,
  Search,
  UserPlus,
  type LucideIcon,
} from "lucide-react"

import { Reveal } from "@/components/motion/reveal"

import { HomeSection, SectionHeader } from "./section-header"

const STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: UserPlus,
    title: "Create your account",
    body: "Sign up in a minute as a buyer, or choose selling and apply to become a verified seller.",
  },
  {
    icon: Search,
    title: "List or browse",
    body: "Sellers add photos, a fair price and the item’s condition. Buyers search by category, price and location.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    body: "Check out with Stripe. Your card details never reach our servers, and every order step is tracked.",
  },
  {
    icon: PackageCheck,
    title: "Receive and review",
    body: "Get your item, then rate the seller once the order is delivered to help the next buyer choose.",
  },
]

/** Four steps from sign-up to review. Linked from the Sell CTA. */
export function HowItWorks() {
  return (
    <HomeSection labelledBy="how-title" id="how-it-works" tone="muted">
      <SectionHeader
        id="how-title"
        eyebrow="How it works"
        title="How Bechedaw.com works"
        description="Buying or selling, it takes four simple steps. We handle the checks and the payment in between."
        align="center"
      />
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <Reveal as="li" key={step.title} index={index} perRow={4}>
            <div className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-6 shadow-card transition hover:shadow-card-hover motion-safe:hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
                  <step.icon className="size-6" aria-hidden="true" />
                </span>
                <span
                  className="font-heading text-3xl font-bold text-muted-foreground/40 tabular-nums"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="text-lg font-semibold">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="text-sm text-pretty text-muted-foreground">
                {step.body}
              </p>
            </div>
          </Reveal>
        ))}
      </ol>
    </HomeSection>
  )
}
