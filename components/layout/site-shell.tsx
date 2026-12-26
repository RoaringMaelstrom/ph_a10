import { Footer } from "./footer"
import { Navbar } from "./navbar"

/**
 * Navbar + content + footer, with a skip link. Used by the public layout
 * and by the root 404 page (which renders outside the route groups).
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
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
      <Footer />
    </div>
  )
}
