import { Check, Clock, XCircle, type LucideIcon } from "lucide-react"

import { formatDate } from "@/lib/format"
import type {
  ApplicationStage,
  SellerApplication,
} from "@/lib/seller-application"
import { cn } from "@/lib/utils"

type StepState = "done" | "current" | "todo" | "failed"
type Step = { label: string; detail?: string; state: StepState }

function stepsFor(
  stage: ApplicationStage,
  application: SellerApplication | null
): Step[] {
  const submitted = application?.submittedAt
    ? `Sent ${formatDate(application.submittedAt)}`
    : undefined
  const reviewed = application?.reviewedAt
    ? formatDate(application.reviewedAt)
    : undefined

  switch (stage) {
    case "pending":
      return [
        { label: "Application sent", detail: submitted, state: "done" },
        {
          label: "Review by our team",
          detail: "Usually 1–2 business days",
          state: "current",
        },
        { label: "Start selling", state: "todo" },
      ]
    case "rejected":
      return [
        { label: "Application sent", detail: submitted, state: "done" },
        {
          label: "Not approved",
          detail: reviewed && `Reviewed ${reviewed}`,
          state: "failed",
        },
        { label: "Start selling", state: "todo" },
      ]
    case "approved":
      return [
        { label: "Application sent", detail: submitted, state: "done" },
        {
          label: "Approved",
          detail: reviewed && `Reviewed ${reviewed}`,
          state: "done",
        },
        { label: "Start selling", state: "current" },
      ]
    default:
      return [
        { label: "Tell us about your shop", state: "current" },
        { label: "Review by our team", state: "todo" },
        { label: "Start selling", state: "todo" },
      ]
  }
}

const ICON: Record<StepState, LucideIcon | null> = {
  done: Check,
  current: Clock,
  failed: XCircle,
  todo: null,
}

const STATE_TEXT: Record<StepState, string> = {
  done: "completed",
  current: "current step",
  failed: "needs your attention",
  todo: "not started",
}

/** Three-step progress: apply → review → sell. */
export function ApplicationSteps({
  stage,
  application,
}: {
  stage: ApplicationStage
  application: SellerApplication | null
}) {
  const steps = stepsFor(stage, application)

  return (
    <ol
      aria-label="Application progress"
      className="grid gap-4 rounded-2xl border bg-card p-5 shadow-card sm:grid-cols-3 sm:p-6"
    >
      {steps.map((step, index) => {
        const Icon = ICON[step.state]
        return (
          <li
            key={step.label}
            aria-current={step.state === "current" ? "step" : undefined}
            className="flex items-center gap-3 sm:flex-col sm:items-start"
          >
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold",
                step.state === "done" &&
                  "border-success bg-success text-success-foreground",
                step.state === "current" &&
                  "border-highlight bg-highlight text-highlight-foreground",
                step.state === "failed" &&
                  "border-destructive bg-destructive/10 text-destructive",
                step.state === "todo" && "border-border text-muted-foreground"
              )}
            >
              {Icon ? (
                <Icon className="size-4" aria-hidden="true" />
              ) : (
                <span aria-hidden="true">{index + 1}</span>
              )}
            </span>
            <span className="flex min-w-0 flex-col">
              <span
                className={cn(
                  "font-medium",
                  step.state === "todo" && "text-muted-foreground",
                  step.state === "failed" && "text-destructive"
                )}
              >
                {step.label}
                <span className="sr-only"> ({STATE_TEXT[step.state]})</span>
              </span>
              {step.detail && (
                <span className="text-sm text-muted-foreground">
                  {step.detail}
                </span>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
