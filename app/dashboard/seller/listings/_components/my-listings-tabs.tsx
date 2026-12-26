import { FilterTabs } from "@/components/filter-tabs"
import {
  MY_LISTING_TABS,
  myListingsHref,
  type MyListingsTab,
} from "@/lib/seller"

export function MyListingsTabs({ current }: { current: MyListingsTab }) {
  return (
    <FilterTabs
      label="Filter by status"
      tabs={MY_LISTING_TABS.map((tab) => ({
        label: tab.label,
        href: myListingsHref({ status: tab.value }),
        active: tab.value === current,
      }))}
    />
  )
}
