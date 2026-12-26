import { Navbar } from "@/components/layout/navbar"

/** Shell for every public page: navbar on top (footer added in Phase 3). */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar />
      <div id="main-content" className="flex flex-1 flex-col">
        {children}
      </div>
    </div>
  )
}
