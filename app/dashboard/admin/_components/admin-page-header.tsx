import { Breadcrumbs, type Crumb } from "@/components/breadcrumbs"
import { ADMIN_HOME } from "@/lib/admin"

/** Breadcrumbs from the admin dashboard, the page title and a summary. */
export function AdminPageHeader({
  title,
  description,
  crumbs = [],
  children,
}: {
  title: string
  description?: React.ReactNode
  /** Crumbs between "Admin dashboard" and this page. */
  crumbs?: Crumb[]
  /** Page actions, shown beside the title from `sm` up. */
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumbs
        items={[
          { label: "Admin dashboard", href: ADMIN_HOME },
          ...crumbs,
          { label: title },
        ]}
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-3xl font-bold break-words">{title}</h1>
          {description && (
            <p className="max-w-2xl text-muted-foreground">{description}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}
