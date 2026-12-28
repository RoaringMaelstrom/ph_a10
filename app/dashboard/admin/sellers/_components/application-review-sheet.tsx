"use client"

import * as React from "react"
import Link from "next/link"
import { useMutation } from "@tanstack/react-query"
import { CircleCheck, Loader2, XCircle } from "lucide-react"
import { toast } from "sonner"

import { UserAvatar } from "@/components/layout/user-avatar"
import { Button } from "@/components/ui/button"
import { adminUserPath, type AdminSeller } from "@/lib/admin"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { sellerDocumentHref } from "@/lib/seller-application"

import { ReasonDialog } from "../../_components/reason-dialog"
import {
  DocumentPreview,
  ReviewFacts,
  ReviewSheet,
} from "../../_components/review-sheet"

type Decision =
  { status: "approved" } | { status: "rejected"; rejectionReason: string }

/**
 * One seller application with its document. Pending applications can be
 * approved (the account becomes an approved seller) or rejected with a
 * reason the applicant sees on their application page.
 */
export function ApplicationReviewSheet({
  seller,
  open,
  onOpenChange,
  onDecided,
}: {
  seller: AdminSeller | null
  open: boolean
  onOpenChange: (open: boolean) => void
  /** `stale`: someone else already decided; reload the list. */
  onDecided: (
    seller: AdminSeller,
    outcome: "approved" | "rejected" | "stale"
  ) => void
}) {
  const [rejecting, setRejecting] = React.useState(false)
  const application = seller?.application ?? null
  const isPending = application?.status === "pending"

  const decide = useMutation({
    mutationFn: ({
      seller,
      decision,
    }: {
      seller: AdminSeller
      decision: Decision
    }) => {
      const id = seller.application?._id
      if (!id) throw new ApiError(404, "This application no longer exists")
      return api.patch(
        `/admin/seller-applications/${encodeURIComponent(id)}`,
        decision,
        { auth: true }
      )
    },
    onSuccess: (_data, { seller, decision }) => {
      setRejecting(false)
      onOpenChange(false)
      if (decision.status === "approved") {
        toast.success(`${seller.name} is now a seller`, {
          description: "They can start listing items. We’ve let them know.",
        })
      } else {
        toast.success("Application rejected", {
          description: `${seller.name} can see your reason and apply again.`,
        })
      }
      onDecided(seller, decision.status)
    },
    onError: (error, { seller }) => {
      setRejecting(false)
      if (error instanceof ApiError && [404, 409].includes(error.status)) {
        onOpenChange(false)
        toast.info("This application was already reviewed", {
          description: "The list has been refreshed.",
        })
        onDecided(seller, "stale")
        return
      }
      toast.error("Couldn’t save your decision", {
        description: getErrorMessage(error),
      })
    },
  })

  const pending = decide.isPending
  const deciding = pending ? decide.variables?.decision.status : undefined

  return (
    <>
      <ReviewSheet
        open={open}
        onOpenChange={(next) => {
          if (!pending) onOpenChange(next)
        }}
        title="Seller application"
        description={
          application?.submittedAt
            ? `Sent ${formatDate(application.submittedAt)}`
            : undefined
        }
        footer={
          seller && isPending ? (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                size="lg"
                disabled={pending}
                onClick={() => setRejecting(true)}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <XCircle data-icon="inline-start" />
                Reject
              </Button>
              <Button
                size="lg"
                disabled={pending}
                onClick={() =>
                  decide.mutate({ seller, decision: { status: "approved" } })
                }
              >
                {deciding === "approved" ? (
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                ) : (
                  <CircleCheck data-icon="inline-start" />
                )}
                {deciding === "approved" ? "Approving…" : "Approve seller"}
              </Button>
            </div>
          ) : undefined
        }
      >
        {seller && (
          <>
            <div className="flex items-center gap-3">
              <UserAvatar name={seller.name} image={seller.image} size="lg" />
              <div className="flex min-w-0 flex-col">
                <Link
                  href={adminUserPath(seller._id)}
                  className="truncate font-semibold underline-offset-4 hover:underline"
                >
                  {seller.name}
                </Link>
                <span className="truncate text-sm text-muted-foreground">
                  {seller.email}
                </span>
              </div>
            </div>

            {application?.status === "rejected" && (
              <div
                role="note"
                className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm"
              >
                <p className="font-medium">Rejected</p>
                <p className="break-words text-muted-foreground">
                  {application.rejectionReason ?? "No reason was recorded."}
                </p>
              </div>
            )}

            <section
              aria-labelledby="application-business"
              className="flex flex-col gap-3"
            >
              <h3 id="application-business" className="font-semibold">
                Business
              </h3>
              <ReviewFacts
                items={[
                  {
                    label: "Business name",
                    value: application?.businessName ?? "Not provided",
                  },
                  {
                    label: "Phone",
                    value: application?.phone ?? seller.phone ?? "Not provided",
                  },
                  {
                    label: "How they applied",
                    value:
                      application?.source === "registration"
                        ? "Signed up to sell"
                        : "Applied from a buyer account",
                  },
                  {
                    label: "Joined",
                    value: formatDate(seller.createdAt),
                  },
                  {
                    label: "About the business",
                    value: application?.businessDescription ?? "Not provided",
                    wide: true,
                  },
                ]}
              />
            </section>

            <section
              aria-labelledby="application-document"
              className="flex flex-col gap-3"
            >
              <h3 id="application-document" className="font-semibold">
                Identity document
              </h3>
              <p className="text-sm text-muted-foreground">
                Check that the name matches the account and the photo is
                readable.
              </p>
              <DocumentPreview
                src={
                  application?.nidOrDocument
                    ? sellerDocumentHref(application)
                    : null
                }
              />
            </section>
          </>
        )}
      </ReviewSheet>

      <ReasonDialog
        open={rejecting}
        onOpenChange={(next) => {
          if (!pending) setRejecting(next)
        }}
        icon={XCircle}
        title="Reject this application?"
        description={
          seller
            ? `${seller.name} will see your reason on their application page and can apply again.`
            : undefined
        }
        label="What needs to change"
        hint="Shown to the applicant. Be specific so they can fix it."
        placeholder="e.g. The document photo is blurry. Please upload a clear photo of your NID."
        confirmLabel="Reject application"
        pendingLabel="Rejecting…"
        pending={deciding === "rejected"}
        onConfirm={(reason) =>
          seller &&
          decide.mutate({
            seller,
            decision: { status: "rejected", rejectionReason: reason },
          })
        }
      />
    </>
  )
}
