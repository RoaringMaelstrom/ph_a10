"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Hourglass, Loader2 } from "lucide-react"

import { RetryButton } from "@/components/retry-button"
import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"

const CHECK_EVERY_MS = 3000
const MAX_CHECKS = 10

/**
 * Stripe hasn't settled the payment yet. Re-runs the server page (which
 * verifies again) every few seconds, then stops and lets the buyer check
 * by hand: the order page updates on its own once the webhook arrives.
 */
export function PaymentPending({ ordersHref }: { ordersHref: string }) {
  const router = useRouter()
  const [checks, setChecks] = React.useState(0)
  const waiting = checks < MAX_CHECKS

  React.useEffect(() => {
    if (!waiting) return
    const timer = window.setTimeout(() => {
      router.refresh()
      setChecks((count) => count + 1)
    }, CHECK_EVERY_MS)
    return () => window.clearTimeout(timer)
  }, [checks, waiting, router])

  return (
    <StatusMessage
      icon={Hourglass}
      eyebrow="Payment processing"
      title="We’re confirming your payment"
      description={
        waiting
          ? "Stripe is still processing it. This page updates by itself, so there’s no need to pay again."
          : "This is taking longer than usual. We’ll notify you as soon as Stripe confirms it, and your order will update. Please don’t pay again."
      }
    >
      {waiting ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Checking with Stripe…
        </p>
      ) : (
        <>
          <RetryButton label="Check again" />
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href={ordersHref} />}
          >
            Go to my orders
          </Button>
        </>
      )}
    </StatusMessage>
  )
}
