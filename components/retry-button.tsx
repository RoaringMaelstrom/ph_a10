"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Re-runs the Server Components on the current page. */
export function RetryButton({ label = "Try again" }: { label?: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <Button
      size="lg"
      onClick={() => startTransition(() => router.refresh())}
      disabled={isPending}
    >
      <RotateCw
        data-icon="inline-start"
        className={cn(isPending && "animate-spin")}
        aria-hidden="true"
      />
      {isPending ? "Retrying…" : label}
    </Button>
  )
}
