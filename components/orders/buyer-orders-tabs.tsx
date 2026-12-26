import { FilterTabs } from "@/components/filter-tabs"
import {
  BUYER_ORDER_TABS,
  buyerOrdersHref,
  type BuyerOrdersTab,
} from "@/lib/orders"

export function BuyerOrdersTabs({
  basePath,
  current,
}: {
  basePath: string
  current: BuyerOrdersTab
}) {
  return (
    <FilterTabs
      label="Filter by status"
      tabs={BUYER_ORDER_TABS.map((tab) => ({
        label: tab.label,
        href: buyerOrdersHref(basePath, { status: tab.value }),
        active: tab.value === current,
      }))}
    />
  )
}
