import { Button } from "@/components/ui/button"

import { ApiStatus } from "./_components/api-status"

// Temporary Phase 1 page: brand preview + API connectivity check.
// Replaced by the real home page in Phase 8.

const swatches = [
  { name: "Primary", className: "bg-primary text-primary-foreground" },
  { name: "Highlight", className: "bg-highlight text-highlight-foreground" },
  { name: "Success", className: "bg-success text-success-foreground" },
  { name: "Secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "Muted", className: "bg-muted text-muted-foreground" },
  { name: "Destructive", className: "bg-destructive text-white" },
]

export default function Page() {
  return (
    <main className="mx-auto flex min-h-svh max-w-4xl flex-col gap-10 px-6 py-16">
      <header className="flex flex-col gap-4">
        <span className="w-fit rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-highlight-foreground">
          Phase 1: foundations
        </span>
        <h1 className="text-4xl font-bold sm:text-5xl">
          Bechedaw<span className="text-primary">.com</span>
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          A trusted community marketplace for pre-owned goods. Verified sellers,
          moderated listings, secure payments.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg">Start Selling</Button>
          <Button size="lg" variant="outline">
            Explore Listings
          </Button>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        {swatches.map((swatch) => (
          <div
            key={swatch.name}
            className={`flex h-20 items-end rounded-xl p-3 text-sm font-medium shadow-card ${swatch.className}`}
          >
            {swatch.name}
          </div>
        ))}
      </section>

      <ApiStatus />

      <p className="font-mono text-xs text-muted-foreground">
        Press <kbd>d</kbd> to toggle dark mode.
      </p>
    </main>
  )
}
