import type { Metadata } from "next"
import Link from "next/link"
import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { SITE } from "@/lib/site"

import { ContactForm } from "./_components/contact-form"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Questions about an order, a listing or your seller application? Get in touch with the Bechedaw.com support team.",
}

const CHANNELS: {
  icon: LucideIcon
  label: string
  value: string
  href?: string
}[] = [
  {
    icon: Mail,
    label: "Email",
    value: SITE.contact.email,
    href: `mailto:${SITE.contact.email}`,
  },
  {
    icon: Phone,
    label: "Phone",
    value: SITE.contact.phone,
    href: SITE.contact.phoneHref,
  },
  { icon: MapPin, label: "Office", value: SITE.contact.address },
  { icon: Clock, label: "Support hours", value: SITE.contact.hours },
]

export default function ContactPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-16 sm:px-6 lg:py-20">
      <PageHeader
        eyebrow="Contact"
        title="We're here to help"
        description="Questions about an order, a listing or your seller application? Send us a message and a real person will get back to you."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <aside className="flex flex-col gap-6">
          <ul className="flex flex-col gap-3">
            {CHANNELS.map(({ icon: Icon, label, value, href }) => (
              <li
                key={label}
                className="flex items-start gap-4 rounded-2xl border bg-card p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  {href ? (
                    <a
                      href={href}
                      className="font-medium break-words underline-offset-4 hover:text-primary hover:underline"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="font-medium">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="rounded-2xl border border-highlight/50 bg-highlight/10 p-5 text-sm">
            <p className="mb-1 font-semibold">Reporting a listing or a user?</p>
            <p className="text-muted-foreground">
              Choose “Report a listing or user” as the topic and include a link.
              Our moderators review every report. See our{" "}
              <Link
                href="/terms#prohibited"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                marketplace rules
              </Link>{" "}
              for what’s not allowed.
            </p>
          </div>
        </aside>

        <section
          aria-labelledby="contact-form-title"
          className="rounded-2xl border bg-card p-6 shadow-card sm:p-8"
        >
          <h2 id="contact-form-title" className="mb-6 text-2xl font-bold">
            Send us a message
          </h2>
          <ContactForm />
        </section>
      </div>
    </main>
  )
}
