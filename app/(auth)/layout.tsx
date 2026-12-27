import { BadgeCheck, ShieldCheck, Star } from "lucide-react"

import { Logo } from "@/components/logo"

const promises = [
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    text: "Every seller is reviewed by our team before they can list.",
  },
  {
    icon: ShieldCheck,
    title: "Secure checkout",
    text: "Pay by card. The seller is paid only for confirmed orders.",
  },
  {
    icon: Star,
    title: "Honest reviews",
    text: "Only buyers who received their item can leave a review.",
  },
]

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Brand panel: desktop only, so the form comes first on small screens. */}
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-highlight/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-primary-foreground/10 blur-3xl"
        />

        <Logo className="relative [&_span]:text-primary-foreground [&_span_span]:text-highlight dark:[&_span_span]:text-primary-foreground [&_svg>path:first-child]:fill-primary-foreground [&_svg>path:last-child]:stroke-primary" />

        <div className="relative flex max-w-md flex-col gap-8">
          <h2 className="text-4xl leading-tight font-bold text-balance">
            Give good things a second home.
          </h2>
          <ul className="flex flex-col gap-5">
            {promises.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/10">
                  <Icon className="size-5 text-highlight" aria-hidden="true" />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="font-semibold">{title}</span>
                  <span className="text-sm text-primary-foreground/90">
                    {text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-primary-foreground/80">
          © {new Date().getFullYear()} Bechedaw.com
        </p>
      </aside>

      <main className="flex flex-col px-5 py-8 sm:px-10">
        <Logo className="lg:hidden" />
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-lg">{children}</div>
        </div>
      </main>
    </div>
  )
}
