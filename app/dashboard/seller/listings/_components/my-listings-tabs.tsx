import Link from "next/link"

import {
  MY_LISTING_TABS,
  myListingsHref,
  type MyListingsTab,
} from "@/lib/seller"
import { cn } from "@/lib/utils"

/** Status filter as links, so each tab is a shareable, back-able URL. */
export function MyListingsTabs({ current }: { current: MyListingsTab }) {
  return (
    <nav
      aria-label="Filter by status"
      className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
    >
      <ul className="flex w-max gap-1 rounded-xl bg-muted p-1">
        {MY_LISTING_TABS.map((tab) => {
          const active = tab.value === current
          return (
            <li key={tab.value}>
              <Link
                href={myListingsHref({ status: tab.value })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
