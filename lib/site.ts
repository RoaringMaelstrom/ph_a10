/**
 * Public business details shown in the footer, contact page and terms.
 * Placeholder values: replace them with the real support channels and
 * social accounts before launch.
 */
export const SITE = {
  name: "Bechedaw.com",
  tagline: "Buy & sell pre-owned goods in your community",
  description:
    "A trusted community marketplace for pre-owned goods. Verified sellers, moderated listings, secure payments and honest reviews.",
  contact: {
    email: "support@bechedaw.com",
    phone: "+880 1700-000000",
    phoneHref: "tel:+8801700000000",
    address: "House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh",
    hours: "Saturday to Thursday, 10am to 7pm (GMT+6)",
  },
} as const

export const SOCIAL_LINKS = [
  {
    network: "facebook",
    label: "Facebook",
    href: "https://facebook.com/bechedaw",
  },
  {
    network: "instagram",
    label: "Instagram",
    href: "https://instagram.com/bechedaw",
  },
  { network: "x", label: "X", href: "https://x.com/bechedaw" },
  {
    network: "youtube",
    label: "YouTube",
    href: "https://youtube.com/@bechedaw",
  },
] as const

export type SocialNetwork = (typeof SOCIAL_LINKS)[number]["network"]
