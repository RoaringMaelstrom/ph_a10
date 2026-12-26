import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export type DataTableColumn<T> = {
  id: string
  header: React.ReactNode
  cell: (row: T) => React.ReactNode
  /** Classes for both the header and the body cells of this column. */
  className?: string
}

/**
 * Responsive table for dashboard lists. From `md` up it is a real table
 * (scrolling sideways if it must); below that, each row renders as a card
 * through `renderCard`. Without `renderCard` the table is used everywhere.
 *
 * Cells are render functions, so use it from the component that owns the
 * data (a Server Component, or a Client Component for interactive rows).
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  renderCard,
  className,
}: {
  /** Describes the table for screen readers; visually hidden. */
  caption: string
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowKey: (row: T) => string
  renderCard?: (row: T) => React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      {renderCard && (
        <ul aria-label={caption} className="flex flex-col gap-3 md:hidden">
          {rows.map((row) => (
            <li key={getRowKey(row)}>{renderCard(row)}</li>
          ))}
        </ul>
      )}

      <div
        className={cn(
          "rounded-2xl border bg-card shadow-card",
          renderCard && "hidden md:block"
        )}
      >
        <Table>
          <TableCaption className="sr-only">{caption}</TableCaption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  scope="col"
                  className={cn(
                    "h-11 px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase",
                    column.className
                  )}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={getRowKey(row)}>
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    className={cn("px-4 py-3", column.className)}
                  >
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
