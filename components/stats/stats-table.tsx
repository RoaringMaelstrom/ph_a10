import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export type StatsTableColumn = {
  header: string
  /** Figures line up on the right. */
  numeric?: boolean
}

/** The table view of a chart: one row per bar, point or part. */
export function StatsTable({
  caption,
  columns,
  rows,
}: {
  caption: string
  columns: StatsTableColumn[]
  /** Cells already formatted, in column order. The first names the row. */
  rows: { key: string; cells: React.ReactNode[] }[]
}) {
  return (
    <Table>
      <caption className="sr-only">{caption}</caption>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {columns.map((column) => (
            <TableHead
              key={column.header}
              scope="col"
              className={cn(
                "text-muted-foreground",
                column.numeric && "text-right"
              )}
            >
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key}>
            {row.cells.map((cell, index) =>
              index === 0 ? (
                <TableHead
                  key={index}
                  scope="row"
                  className="font-normal whitespace-normal"
                >
                  {cell}
                </TableHead>
              ) : (
                <TableCell
                  key={index}
                  className={cn(
                    columns[index]?.numeric && "text-right tabular-nums"
                  )}
                >
                  {cell}
                </TableCell>
              )
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
