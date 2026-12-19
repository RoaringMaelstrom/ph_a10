"use client"

import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { api, getErrorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"

type Health = {
  api: string
  database: "up" | "down"
  uptime: number
  timestamp: string
}

/** Phase 1 check: proves client → API connectivity, CORS and the toast system. */
export function ApiStatus() {
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["health"],
    queryFn: () => api.get<Health>("/health"),
    retry: false,
  })

  const state = isPending
    ? { label: "Checking…", tone: "bg-muted-foreground" }
    : error
      ? { label: getErrorMessage(error), tone: "bg-destructive" }
      : { label: data.message, tone: "bg-success" }

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-card">
      <div className="flex items-center gap-2 text-sm font-medium">
        <span className={cn("size-2.5 rounded-full", state.tone)} />
        API status
      </div>
      <p className="text-sm text-muted-foreground">{state.label}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={isFetching}
          onClick={async () => {
            const result = await refetch()
            if (result.error) toast.error(getErrorMessage(result.error))
            else
              toast.success("API reachable", {
                description: result.data?.message,
              })
          }}
        >
          {isFetching ? "Checking…" : "Re-check"}
        </Button>
      </div>
    </div>
  )
}
