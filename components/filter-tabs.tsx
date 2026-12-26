import Link from "next/link"

import { cn } from "@/lib/utils"

export type FilterTab = { label: string; href: string; active: boolean }

/**
 * A row of filters as links, so each one is a shareable, back-able URL.
 * Scrolls sideways on narrow screens instead of wrapping.
 */
export function FilterTabs({
  label,
  tabs,
}: {
  /** Names the group for screen readers, e.g. "Filter by status". */
  label: string
  tabs: FilterTab[]
}) {
  return (
    <nav
      aria-label={label}
      className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
    >
      <ul className="flex w-max gap-1 rounded-xl bg-muted p-1">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={cn(
                "flex h-8 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                tab.active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
