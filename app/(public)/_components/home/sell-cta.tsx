import Link from "next/link"
import {
  ArrowRight,
  ClipboardCheck,
  LayoutDashboard,
  Store,
  Timer,
  type LucideIcon,
} from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { Button } from "@/components/ui/button"

const PERKS: { icon: LucideIcon; text: string }[] = [
  { icon: Timer, text: "Apply once, then list items in minutes" },
  {
    icon: ClipboardCheck,
    text: "Every listing is reviewed, so buyers trust what they see",
  },
  {
    icon: LayoutDashboard,
    text: "Track orders, sales and reviews from your dashboard",
  },
]

export function SellCta({ sellHref }: { sellHref: string }) {
  return (
    <section
      aria-labelledby="sell-cta-title"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-24"
    >
      <Reveal className="grid gap-10 overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:p-14 dark:border dark:border-primary/25 dark:bg-secondary dark:text-secondary-foreground">
        <div className="flex flex-col items-start gap-5">
          <p className="text-sm font-semibold tracking-wide text-primary-foreground/75 uppercase dark:text-primary">
            For sellers
          </p>
          <h2 id="sell-cta-title" className="text-3xl font-bold sm:text-4xl">
            Turn what you no longer use into cash
          </h2>
          <p className="max-w-xl text-base text-pretty text-primary-foreground/80 sm:text-lg dark:text-secondary-foreground/80">
            That phone in a drawer or the sofa you replaced can be someone
            else’s great find. Reach buyers across Bangladesh who are looking
            for exactly that.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button
              size="lg"
              className="h-11 bg-highlight px-5 text-base text-highlight-foreground hover:bg-highlight/85"
              nativeButton={false}
              render={<Link href={sellHref} />}
            >
              <Store data-icon="inline-start" aria-hidden="true" />
              Start Selling
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 border-primary-foreground/30 bg-transparent px-5 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:border-secondary-foreground/25 dark:bg-transparent dark:text-secondary-foreground dark:hover:bg-secondary-foreground/10 dark:hover:text-secondary-foreground"
              nativeButton={false}
              render={<a href="#how-it-works" />}
            >
              See how it works
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
        </div>
        <ul className="flex flex-col gap-4 rounded-2xl bg-primary-foreground/10 p-6 dark:bg-background/40">
          {PERKS.map((perk) => (
            <li key={perk.text} className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/15 dark:bg-primary/15 dark:text-primary">
                <perk.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="pt-1.5 text-sm font-medium sm:text-base">
                {perk.text}
              </span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
