import { AssistantWidget } from "@/components/assistant/assistant-widget"
import { SiteShell } from "@/components/layout/site-shell"

/**
 * Shell for every public page: navbar on top, footer at the bottom and the
 * Bechedaw Assistant button in the corner.
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <SiteShell>{children}</SiteShell>
      <AssistantWidget />
    </>
  )
}
