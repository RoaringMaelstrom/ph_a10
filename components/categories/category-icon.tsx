import { createElement } from "react"
import {
  Baby,
  Bike,
  BookOpen,
  Briefcase,
  Camera,
  Car,
  Dumbbell,
  Gamepad2,
  Gem,
  Guitar,
  Hammer,
  Laptop,
  PawPrint,
  Refrigerator,
  Shapes,
  Shirt,
  Smartphone,
  Sofa,
  Tv,
  Watch,
  type LucideIcon,
  type LucideProps,
} from "lucide-react"

/**
 * Icon per category slug, used when a category has no image. Slugs are set
 * by admins, so the list matches on keywords and falls back to a generic
 * shape icon for anything new.
 */
const ICON_RULES: [RegExp, LucideIcon][] = [
  [/phone|mobile|electronic|gadget/, Smartphone],
  [/laptop|computer|pc/, Laptop],
  [/tv|television|audio/, Tv],
  [/camera|photo/, Camera],
  [/game|gaming|console/, Gamepad2],
  [/furniture|sofa|decor/, Sofa],
  [/appliance|kitchen/, Refrigerator],
  [/car|vehicle|motor/, Car],
  [/bike|bicycle|cycle/, Bike],
  [/book|stationery/, BookOpen],
  [/fashion|cloth|apparel/, Shirt],
  [/watch|accessor/, Watch],
  [/jewel/, Gem],
  [/sport|fitness|gym/, Dumbbell],
  [/baby|kid|toy/, Baby],
  [/music|instrument|guitar/, Guitar],
  [/pet/, PawPrint],
  [/tool|hardware|diy/, Hammer],
  [/office|business/, Briefcase],
]

function iconFor(slug: string): LucideIcon {
  return ICON_RULES.find(([pattern]) => pattern.test(slug))?.[1] ?? Shapes
}

/** The icon for a category slug. Decorative unless given an aria-label. */
export function CategoryIcon({
  slug,
  ...props
}: LucideProps & { slug: string }) {
  return createElement(iconFor(slug), { "aria-hidden": true, ...props })
}
