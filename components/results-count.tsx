import type { PaginationMeta } from "@/lib/api"
import { formatNumber } from "@/lib/format"

/** "Showing 21–40 of 132 users" above a paginated table. */
export function ResultsCount({
  meta,
  shown,
  noun,
}: {
  meta: PaginationMeta
  /** Rows on this page. */
  shown: number
  noun: { one: string; other: string }
}) {
  const first = (meta.page - 1) * meta.limit + 1
  const last = first + shown - 1

  return (
    <p className="text-sm text-muted-foreground">
      Showing{" "}
      <span className="font-medium text-foreground tabular-nums">
        {first}–{last}
      </span>{" "}
      of{" "}
      <span className="font-medium text-foreground tabular-nums">
        {formatNumber(meta.total)}
      </span>{" "}
      {meta.total === 1 ? noun.one : noun.other}
    </p>
  )
}
