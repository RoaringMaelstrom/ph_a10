import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  Check,
  Clock,
  ShoppingBag,
  Store,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { requireRole } from "@/lib/dal"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Seller application status" }

type Step = { label: string; state: "done" | "current" | "todo" | "failed" }

function StepIcon({ state }: { state: Step["state"] }) {
  const Icon: LucideIcon =
    state === "done" ? Check : state === "failed" ? XCircle : Clock
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full border-2",
        state === "done" && "border-success bg-success text-success-foreground",
        state === "current" &&
          "border-highlight bg-highlight/15 text-highlight-foreground",
        state === "failed" &&
          "border-destructive bg-destructive/10 text-destructive",
        state === "todo" && "border-border text-muted-foreground"
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
    </span>
  )
}

/**
 * Pending and rejected sellers land here instead of the seller tools
 * (requireApprovedSeller redirects them). Approved sellers are sent on.
 */
export default async function SellerStatusPage() {
  const user = await requireRole("seller")
  if (user.sellerStatus === "approved") redirect("/dashboard/seller")

  const rejected = user.sellerStatus === "rejected"

  const steps: Step[] = [
    { label: "Account created", state: "done" },
    {
      label: rejected ? "Application not approved" : "Application in review",
      state: rejected ? "failed" : "current",
    },
    { label: "Start listing your items", state: "todo" },
  ]

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-8 py-4">
      <div className="flex flex-col items-center gap-4 text-center">
        <span
          className={cn(
            "flex size-16 items-center justify-center rounded-2xl",
            rejected
              ? "bg-destructive/10 text-destructive"
              : "bg-highlight/20 text-highlight-foreground"
          )}
        >
          {rejected ? (
            <XCircle className="size-8" aria-hidden="true" />
          ) : (
            <Store className="size-8" aria-hidden="true" />
          )}
        </span>
        <h1 className="text-3xl font-bold text-balance">
          {rejected
            ? "Your seller application wasn't approved"
            : "Your seller account is waiting for approval"}
        </h1>
        <p className="max-w-lg text-muted-foreground">
          {rejected
            ? "Our team couldn't approve your application this time. You can still buy on Bechedaw, and you'll find the reason in your notifications."
            : "Our team reviews every new seller to keep the marketplace trustworthy. You'll get a notification as soon as you're approved, and then you can start listing."}
        </p>
      </div>

      <ol className="flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-card">
        {steps.map((step) => (
          <li key={step.label} className="flex items-center gap-4">
            <StepIcon state={step.state} />
            <span
              className={cn(
                "font-medium",
                step.state === "todo" && "text-muted-foreground"
              )}
            >
              {step.label}
              {step.state === "current" && (
                <span className="ml-2 rounded-full bg-highlight/20 px-2 py-0.5 text-xs font-semibold text-highlight-foreground">
                  In progress
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap justify-center gap-3">
        <Button render={<Link href="/" />} nativeButton={false}>
          <ShoppingBag data-icon="inline-start" />
          Browse the marketplace
        </Button>
      </div>
    </section>
  )
}
