import { SiteShell } from "@/components/layout/site-shell"

/** Shell for every public page: navbar on top, footer at the bottom. */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <SiteShell>{children}</SiteShell>
}
