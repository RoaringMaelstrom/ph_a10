"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  BadgeCheck,
  CircleAlert,
  ExternalLink,
  Loader2,
  PartyPopper,
  Pencil,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"
import { SELLER_HOME } from "@/lib/seller"
import {
  APPLICATION_POLL_MS,
  applicationStage,
  sellerDocumentHref,
  type ApplicationStage,
  type SellerApplication,
} from "@/lib/seller-application"
import { cn } from "@/lib/utils"

import { ApplicationForm } from "./application-form"
import { ApplicationSteps } from "./application-steps"

const QUERY_KEY = ["seller-application", "me"] as const

const PERKS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Store,
    title: "Reach buyers nationwide",
    body: "Your listings appear in search, categories and on the home page.",
  },
  {
    icon: Wallet,
    title: "Get paid securely",
    body: "Buyers pay online through Stripe before you ship anything.",
  },
  {
    icon: BadgeCheck,
    title: "A verified seller badge",
    body: "Reviewed sellers earn more trust, and more sales.",
  },
]

const HEADINGS: Record<
  ApplicationStage,
  { eyebrow: string; title: string; description: string }
> = {
  new: {
    eyebrow: "Sell on Bechedaw",
    title: "Become a seller",
    description:
      "Turn things you no longer use into cash. Tell us about your shop and our team will review your application, usually within 1–2 business days.",
  },
  draft: {
    eyebrow: "Seller application",
    title: "Finish your seller application",
    description:
      "You signed up to sell. Add your shop details and an ID document so our team can review your account.",
  },
  pending: {
    eyebrow: "Seller application",
    title: "Your application is in review",
    description:
      "Thanks for applying! Our team checks every new seller to keep Bechedaw trustworthy. You can keep shopping in the meantime.",
  },
  rejected: {
    eyebrow: "Seller application",
    title: "Your application wasn’t approved",
    description:
      "Our team couldn’t approve it this time. Check the reason below, update your details and send it again.",
  },
  approved: {
    eyebrow: "Seller application",
    title: "You’re approved!",
    description:
      "Welcome to the seller community. Your seller tools are ready, so you can list your first item now.",
  },
}

async function fetchApplication(): Promise<SellerApplication | null> {
  const { data } = await api.get<SellerApplication | null>(
    "/seller-applications/me",
    { auth: true }
  )
  return data ?? null
}

/**
 * The whole become-a-seller flow on one page: perks + form for new
 * applicants, a status tracker once submitted (re-checked every
 * APPLICATION_POLL_MS while in review), the reason and a prefilled form
 * after a rejection, and a hand-off to the seller dashboard on approval.
 */
export function SellerApplicationView({
  initialApplication,
  phone,
}: {
  initialApplication: SellerApplication | null
  phone: string
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const [reapplying, setReapplying] = React.useState(false)

  const query = useQuery({
    queryKey: QUERY_KEY,
    queryFn: fetchApplication,
    initialData: initialApplication,
    staleTime: APPLICATION_POLL_MS,
    refetchInterval: (q) =>
      applicationStage(q.state.data ?? null) === "pending"
        ? APPLICATION_POLL_MS
        : false,
  })
  const application = query.data ?? null
  const stage = applicationStage(application)
  const heading = HEADINGS[stage]
  const showForm = stage === "new" || stage === "draft" || reapplying

  // Approval arrives through the poll: show the approved state for a moment,
  // then move on to the seller tools (the server reads the new role).
  const handedOff = React.useRef(stage === "approved")
  React.useEffect(() => {
    if (stage !== "approved" || handedOff.current) return
    const timer = window.setTimeout(() => {
      handedOff.current = true
      toast.success("You’re now a seller on Bechedaw", {
        description: "List your first item whenever you’re ready.",
      })
      router.replace(SELLER_HOME)
      router.refresh()
    }, 2000)
    return () => window.clearTimeout(timer)
  }, [stage, router])

  function handleSubmitted(next: SellerApplication) {
    queryClient.setQueryData(QUERY_KEY, next)
    setReapplying(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
    headingRef.current?.focus({ preventScroll: true })
  }

  function startReapply() {
    setReapplying(true)
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-primary">
          {heading.eyebrow}
        </span>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-3xl font-bold outline-none"
        >
          {reapplying ? "Update your application" : heading.title}
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          {reapplying
            ? "Fix what our team pointed out, then send your application again."
            : heading.description}
        </p>
      </div>

      <ApplicationSteps stage={stage} application={application} />

      {stage === "new" && (
        <ul className="grid gap-4 sm:grid-cols-3" aria-label="Why sell here">
          {PERKS.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="flex gap-3 rounded-2xl bg-secondary/60 p-4"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-medium">{title}</span>
                <span className="text-sm text-muted-foreground">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {stage === "rejected" && application?.rejectionReason && (
        <div
          role="note"
          aria-label="Reason from our team"
          className="flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5"
        >
          <CircleAlert
            className="mt-0.5 size-5 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1">
            <span className="font-medium">Reason from our team</span>
            <p className="text-sm whitespace-pre-line text-muted-foreground">
              {application.rejectionReason}
            </p>
          </div>
        </div>
      )}

      {showForm ? (
        <ApplicationForm
          // Fresh defaults each time the form opens.
          key={`${application?._id ?? "new"}-${reapplying}`}
          previous={application}
          phone={phone}
          resubmit={reapplying}
          onSubmitted={handleSubmitted}
          onCancel={reapplying ? () => setReapplying(false) : undefined}
        />
      ) : (
        <>
          {stage === "pending" && (
            <LiveCheck
              checking={query.isFetching}
              failed={query.isRefetchError}
              onCheck={() => void query.refetch()}
            />
          )}

          {application && <SubmittedDetails application={application} />}

          <div className="flex flex-wrap gap-3">
            {stage === "approved" && (
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href={SELLER_HOME} />}
              >
                <PartyPopper data-icon="inline-start" />
                Go to seller dashboard
              </Button>
            )}
            {stage === "rejected" && (
              <Button size="lg" onClick={startReapply}>
                <Pencil data-icon="inline-start" />
                Update and apply again
              </Button>
            )}
            <Button
              size="lg"
              variant={stage === "pending" ? "default" : "outline"}
              nativeButton={false}
              render={<Link href="/listings" />}
            >
              <ShoppingBag data-icon="inline-start" />
              Browse the marketplace
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

/** "We'll keep checking" line with a manual check, shown while in review. */
function LiveCheck({
  checking,
  failed,
  onCheck,
}: {
  checking: boolean
  failed: boolean
  onCheck: () => void
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
      <p
        className="flex items-center gap-2.5 text-sm text-muted-foreground"
        aria-live="polite"
      >
        <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
          <span
            className={cn(
              "absolute inline-flex size-full rounded-full opacity-75 motion-safe:animate-ping",
              failed ? "bg-destructive" : "bg-success"
            )}
          />
          <span
            className={cn(
              "relative inline-flex size-2.5 rounded-full",
              failed ? "bg-destructive" : "bg-success"
            )}
          />
        </span>
        {failed
          ? "We couldn’t check for updates just now. We’ll try again shortly."
          : "This page updates on its own when our team makes a decision."}
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={onCheck}
        disabled={checking}
        className="self-start sm:self-auto"
      >
        {checking ? (
          <Loader2 className="animate-spin" data-icon="inline-start" />
        ) : (
          <RefreshCw data-icon="inline-start" />
        )}
        {checking ? "Checking…" : "Check now"}
      </Button>
    </div>
  )
}

/** What the applicant sent, for reference while waiting or re-applying. */
function SubmittedDetails({ application }: { application: SellerApplication }) {
  return (
    <section
      aria-labelledby="submitted-details"
      className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-card sm:p-6"
    >
      <h2 id="submitted-details" className="text-lg font-semibold">
        What you sent
      </h2>
      <dl className="grid gap-4 sm:grid-cols-[12rem_1fr]">
        <dt className="text-sm text-muted-foreground">Shop name</dt>
        <dd className="font-medium">{application.businessName ?? "—"}</dd>
        <dt className="text-sm text-muted-foreground">Mobile number</dt>
        <dd className="font-medium tabular-nums">{application.phone ?? "—"}</dd>
        <dt className="text-sm text-muted-foreground">What you’ll sell</dt>
        <dd className="text-sm whitespace-pre-line">
          {application.businessDescription ?? "—"}
        </dd>
        <dt className="text-sm text-muted-foreground">ID document</dt>
        <dd>
          {application.nidOrDocument ? (
            <a
              href={sellerDocumentHref(application)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              View uploaded document
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            "—"
          )}
        </dd>
      </dl>
    </section>
  )
}
