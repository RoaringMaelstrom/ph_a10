"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

type Update<T> = Partial<T> | "removed"

/**
 * Instant feedback for moderation tables. After an action succeeds the row
 * is patched (or hidden when it no longer belongs in the current view),
 * then the Server Component is refreshed so totals and pagination catch
 * up. Fresh rows from the server replace every local update.
 */
export function useRowUpdates<T extends { _id: string }>(rows: T[]) {
  const router = useRouter()
  const [isRefreshing, startRefresh] = React.useTransition()
  const [updates, setUpdates] = React.useState<Map<string, Update<T>>>(
    () => new Map()
  )

  const [seededFrom, setSeededFrom] = React.useState(rows)
  if (seededFrom !== rows) {
    setSeededFrom(rows)
    setUpdates(new Map())
  }

  const visible = React.useMemo(
    () =>
      rows.flatMap((row) => {
        const update = updates.get(row._id)
        if (update === "removed") return []
        return update ? [{ ...row, ...update }] : [row]
      }),
    [rows, updates]
  )

  const apply = React.useCallback(
    (id: string, update: Update<T>) => {
      setUpdates((previous) => {
        const next = new Map(previous)
        const current = next.get(id)
        next.set(
          id,
          update === "removed" || current === "removed" || !current
            ? update
            : { ...current, ...update }
        )
        return next
      })
      startRefresh(() => router.refresh())
    },
    [router]
  )

  return { rows: visible, apply, isRefreshing }
}
