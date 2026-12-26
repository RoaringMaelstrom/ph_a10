"use client"

import { useState } from "react"
import { Download, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import type { Order } from "@/lib/orders"

/** Downloads the order's PDF receipt, built in the browser. */
export function ReceiptButton({
  order,
  size = "lg",
}: {
  order: Order
  size?: "sm" | "lg"
}) {
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    try {
      const { downloadReceipt } = await import("@/lib/receipt-pdf")
      await downloadReceipt(order)
    } catch (error) {
      console.error("[receipt] could not build the PDF:", error)
      toast.error("Couldn’t create the receipt", {
        description: "Please try again in a moment.",
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button size={size} variant="outline" disabled={busy} onClick={download}>
      {busy ? (
        <Loader2 className="animate-spin" data-icon="inline-start" />
      ) : (
        <Download data-icon="inline-start" />
      )}
      {busy ? "Preparing…" : "Download receipt"}
    </Button>
  )
}
