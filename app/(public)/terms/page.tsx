import type { Metadata } from "next"
import Link from "next/link"

import { PageHeader } from "@/components/page-header"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The rules for buying and selling on Bechedaw.com: accounts, seller approval, listings, payments, reviews and prohibited items.",
}

const LAST_UPDATED = "December 27, 2026"

type Section = { id: string; title: string; body: React.ReactNode }

const SECTIONS: Section[] = [
  {
    id: "acceptance",
    title: "Accepting these terms",
    body: (
      <>
        <p>
          By creating an account or using {SITE.name} (“Bechedaw”, “we”, “us”),
          you agree to these Terms of Service. If you don’t agree, please don’t
          use the marketplace.
        </p>
        <p>
          Bechedaw is a platform that connects people who want to buy and sell
          pre-owned goods. Unless we say otherwise, we are not the seller of the
          items listed, and the contract for each sale is between the buyer and
          the seller.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Your account",
    body: (
      <ul>
        <li>
          You must be at least 18 years old, or have a parent or guardian’s
          permission, to use Bechedaw.
        </li>
        <li>
          Give accurate information when you register and keep it up to date.
        </li>
        <li>
          Keep your password private. You are responsible for activity on your
          account.
        </li>
        <li>
          One person may hold one account. Accounts can’t be sold or
          transferred.
        </li>
      </ul>
    ),
  },
  {
    id: "selling",
    title: "Selling on Bechedaw",
    body: (
      <>
        <p>
          To sell, you must apply for a seller account and be approved by our
          team. We may ask for proof of identity, and we can refuse or withdraw
          approval at our discretion.
        </p>
        <ul>
          <li>Only list items you own and have the right to sell.</li>
          <li>
            Describe the condition honestly and use real photos of the actual
            item.
          </li>
          <li>
            Listings are reviewed before they appear publicly, and edited
            listings are reviewed again.
          </li>
          <li>
            Once an order is confirmed, ship the item promptly and keep the
            buyer informed.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "buying",
    title: "Buying and payments",
    body: (
      <>
        <p>
          Prices are shown in Bangladeshi Taka (৳). Payments are processed by
          our payment partner, Stripe. Bechedaw never sees or stores your full
          card details.
        </p>
        <ul>
          <li>
            Read the listing carefully and check the seller’s reviews before you
            buy.
          </li>
          <li>
            An order is placed once your payment succeeds. You can follow its
            status from your dashboard.
          </li>
          <li>
            If an item doesn’t arrive or is significantly different from its
            description, contact us within 7 days of the expected delivery date.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "reviews",
    title: "Reviews",
    body: (
      <p>
        Only buyers who completed a purchase can review the seller, once per
        order. Reviews must be honest and about the transaction. We may remove
        reviews that are abusive, off-topic, contain personal information, or
        were written in exchange for a reward.
      </p>
    ),
  },
  {
    id: "prohibited",
    title: "Prohibited items and conduct",
    body: (
      <>
        <p>You may not list, sell or buy:</p>
        <ul>
          <li>
            Weapons, explosives, drugs, alcohol, tobacco or prescription
            medicine.
          </li>
          <li>
            Stolen goods, counterfeits, or items that infringe someone else’s
            rights.
          </li>
          <li>Live animals, human remains, or hazardous materials.</li>
          <li>Personal data, accounts, or anything illegal in Bangladesh.</li>
        </ul>
        <p>You also agree not to:</p>
        <ul>
          <li>
            Ask buyers to pay outside Bechedaw, or move a deal off the platform
            to avoid fees or protections.
          </li>
          <li>Harass, threaten or discriminate against other users.</li>
          <li>Post misleading listings, fake reviews, or spam.</li>
          <li>
            Interfere with the site’s security, or scrape it without permission.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "suspension",
    title: "Suspension and removal",
    body: (
      <p>
        We may remove listings, cancel orders, or suspend or close accounts that
        break these terms or put other users at risk. Where we can, we’ll tell
        you why. If you think we made a mistake, contact us and we’ll take
        another look.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Disclaimers and liability",
    body: (
      <>
        <p>
          Items on Bechedaw are pre-owned and sold by independent sellers. We
          work hard to keep the marketplace safe, but we can’t guarantee the
          quality, safety or legality of every item, or that the site will
          always be available without errors.
        </p>
        <p>
          To the extent permitted by law, Bechedaw is not liable for indirect or
          consequential losses arising from your use of the marketplace or from
          a transaction between users.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms from time to time. When we make significant
        changes, we’ll let you know on the site or by email before they take
        effect. Continuing to use Bechedaw after that means you accept the
        updated terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about these terms? Email{" "}
        <a href={`mailto:${SITE.contact.email}`}>{SITE.contact.email}</a> or use
        our <Link href="/contact">contact form</Link>.
      </p>
    ),
  },
]

export default function TermsPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-16 sm:px-6 lg:py-20">
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        description="The ground rules that keep Bechedaw fair and safe for buyers and sellers."
      >
        <p className="text-sm text-muted-foreground">
          Last updated: <time dateTime="2026-12-27">{LAST_UPDATED}</time>
        </p>
      </PageHeader>

      <div className="grid gap-10 lg:grid-cols-[16rem_1fr]">
        <nav
          aria-label="On this page"
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <p className="mb-3 text-sm font-semibold">On this page</p>
          <ol className="flex flex-col gap-1 border-l text-sm">
            {SECTIONS.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="-ml-px block border-l border-transparent py-1 pl-4 text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                >
                  {index + 1}. {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="flex max-w-3xl flex-col gap-10">
          {SECTIONS.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="scroll-mt-24"
            >
              <h2
                id={`${section.id}-title`}
                className="mb-3 text-2xl font-bold"
              >
                {index + 1}. {section.title}
              </h2>
              <div className="flex flex-col gap-3 leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-5">
                {section.body}
              </div>
            </section>
          ))}
        </article>
      </div>
    </main>
  )
}
