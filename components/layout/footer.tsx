import Link from "next/link"
import { Clock, Mail, MapPin, Phone } from "lucide-react"

import { SOCIAL_ICONS } from "@/components/icons/social-icons"
import { Logo } from "@/components/logo"
import { SITE, SOCIAL_LINKS } from "@/lib/site"

import { NewsletterForm } from "./newsletter-form"

const FOOTER_COLUMNS = [
  {
    title: "Marketplace",
    links: [
      { href: "/", label: "Home" },
      { href: "/listings", label: "Browse Listings" },
      { href: "/categories", label: "Categories" },
      { href: "/register?type=sell", label: "Start Selling" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms of Service" },
    ],
  },
] as const

const linkClass =
  "rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t bg-muted/40">
      {/* Newsletter band */}
      <div className="border-b">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-md flex-col gap-1.5">
            <h2 className="text-xl font-bold">Never miss a good deal</h2>
            <p className="text-sm text-muted-foreground">
              Get new arrivals from your area and tips for selling faster. One
              email a week, unsubscribe any time.
            </p>
          </div>
          <div className="w-full lg:max-w-md">
            <NewsletterForm />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        {/* Brand */}
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            {SITE.description}
          </p>
          <ul className="flex gap-2" aria-label="Follow Bechedaw">
            {SOCIAL_LINKS.map(({ network, label, href }) => {
              const Icon = SOCIAL_ICONS[network]
              return (
                <li key={network}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Bechedaw on ${label}`}
                    title={label}
                    className="flex size-9 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Link columns */}
        {FOOTER_COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="mb-4 text-sm font-semibold">{column.title}</h2>
            <ul className="flex flex-col gap-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Contact */}
        <div>
          <h2 className="mb-4 text-sm font-semibold">Get in touch</h2>
          <address className="flex flex-col gap-3 text-sm text-muted-foreground not-italic">
            <a
              href={`mailto:${SITE.contact.email}`}
              className={`${linkClass} flex items-start gap-2.5`}
            >
              <Mail
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              {SITE.contact.email}
            </a>
            <a
              href={SITE.contact.phoneHref}
              className={`${linkClass} flex items-start gap-2.5`}
            >
              <Phone
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              {SITE.contact.phone}
            </a>
            <p className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              {SITE.contact.address}
            </p>
            <p className="flex items-start gap-2.5">
              <Clock
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              {SITE.contact.hours}
            </p>
          </address>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            &copy; {year} {SITE.name}. All rights reserved.
          </p>
          <p>Made for buyers and sellers across Bangladesh.</p>
        </div>
      </div>
    </footer>
  )
}
