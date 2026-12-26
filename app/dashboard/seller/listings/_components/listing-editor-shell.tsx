import { Camera, ClipboardCheck, Lightbulb, Tag } from "lucide-react"

import { Breadcrumbs, type Crumb } from "@/components/breadcrumbs"
import { SELLER_HOME, SELLER_LISTINGS_PATH } from "@/lib/seller"

const TIPS = [
  {
    icon: Camera,
    text: "Use daylight and a plain background. Put the best photo first.",
  },
  {
    icon: Tag,
    text: "Check similar listings and price fairly. Round numbers sell faster.",
  },
  {
    icon: ClipboardCheck,
    text: "Mention flaws up front. Buyers trust sellers who do.",
  },
]

/** Page frame for the create and edit listing screens. */
export function ListingEditorShell({
  title,
  description,
  current,
  notice,
  children,
}: {
  title: string
  description: string
  current: string
  notice?: React.ReactNode
  children: React.ReactNode
}) {
  const crumbs: Crumb[] = [
    { label: "Seller dashboard", href: SELLER_HOME },
    { label: "My listings", href: SELLER_LISTINGS_PATH },
    { label: current },
  ]

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Breadcrumbs items={crumbs} />
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-balance">{title}</h1>
          <p className="max-w-2xl text-muted-foreground">{description}</p>
        </div>
        {notice}
      </div>

      <div className="grid gap-6 @4xl/main:grid-cols-[minmax(0,1fr)_17rem] @4xl/main:gap-8">
        <div className="min-w-0">{children}</div>
        <aside
          aria-labelledby="listing-tips"
          className="order-first @4xl/main:order-none"
        >
          <div className="flex flex-col gap-4 rounded-2xl bg-secondary/60 p-5 @4xl/main:sticky @4xl/main:top-24">
            <h2
              id="listing-tips"
              className="flex items-center gap-2 text-sm font-semibold"
            >
              <Lightbulb className="size-4 text-primary" aria-hidden="true" />
              Tips for a quick sale
            </h2>
            <ul className="flex flex-col gap-3">
              {TIPS.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex gap-3 text-sm text-muted-foreground"
                >
                  <Icon
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {text}
                </li>
              ))}
            </ul>
            <p className="border-t pt-3 text-xs text-muted-foreground">
              Every listing is reviewed before it goes live, usually within a
              day.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
