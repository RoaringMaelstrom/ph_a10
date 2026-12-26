"use client"

import * as React from "react"
import { useMutation } from "@tanstack/react-query"
import { Trash2, XCircle } from "lucide-react"
import { toast } from "sonner"

import { isLive, type AdminListing } from "@/lib/admin"
import { api, ApiError, getErrorMessage } from "@/lib/api"

import { ReasonDialog } from "../../_components/reason-dialog"

export type ListingAction =
  "approve" | "reject" | "feature" | "unfeature" | "remove"

export type ListingUpdate = Partial<AdminListing> | "removed"

type Target = Pick<AdminListing, "_id" | "title">
type Variables = { action: ListingAction; listing: Target; reason?: string }

/** Which actions make sense for a listing right now. */
export function listingActionsFor(listing: AdminListing): ListingAction[] {
  const actions: ListingAction[] = []
  if (listing.status === "pending") actions.push("approve", "reject")
  if (isLive(listing.status)) {
    actions.push(listing.isFeatured ? "unfeature" : "feature")
  }
  actions.push("remove")
  return actions
}

function send({ action, listing, reason }: Variables) {
  const id = encodeURIComponent(listing._id)
  switch (action) {
    case "approve":
      return api.patch(
        `/admin/listings/${id}/status`,
        { status: "approved" },
        { auth: true }
      )
    case "reject":
      return api.patch(
        `/admin/listings/${id}/status`,
        { status: "rejected", rejectionReason: reason },
        { auth: true }
      )
    case "feature":
    case "unfeature":
      return api.patch(
        `/admin/listings/${id}/feature`,
        { featured: action === "feature" },
        { auth: true }
      )
    case "remove":
      return api.delete(`/admin/listings/${id}`, {
        auth: true,
        body: { reason },
      })
  }
}

function updateFor({ action, reason }: Variables): ListingUpdate {
  switch (action) {
    case "approve":
      return { status: "approved", rejectionReason: null }
    case "reject":
      return { status: "rejected", rejectionReason: reason, isFeatured: false }
    case "feature":
      return { isFeatured: true }
    case "unfeature":
      return { isFeatured: false }
    case "remove":
      return "removed"
  }
}

const SUCCESS: Record<ListingAction, (title: string) => [string, string]> = {
  approve: (title) => [
    "Listing approved",
    `“${title}” is live on the marketplace. We’ve told the seller.`,
  ],
  reject: (title) => [
    "Listing rejected",
    `The seller can see your reason and edit “${title}”.`,
  ],
  feature: (title) => [
    "Listing featured",
    `“${title}” now shows on the home page.`,
  ],
  unfeature: (title) => [
    "Removed from featured",
    `“${title}” no longer shows on the home page.`,
  ],
  remove: (title) => [
    "Listing removed",
    `“${title}” is off the marketplace. Orders keep its details.`,
  ],
}

const FAILURE: Record<ListingAction, string> = {
  approve: "Couldn’t approve the listing",
  reject: "Couldn’t reject the listing",
  feature: "Couldn’t feature the listing",
  unfeature: "Couldn’t remove it from featured",
  remove: "Couldn’t remove the listing",
}

/**
 * Approve, reject (with a reason), feature / unfeature and remove (with a
 * reason). Reject and remove open their dialog; the rest run at once.
 */
export function useListingModeration({
  onDone,
}: {
  onDone: (
    listing: Target,
    update: ListingUpdate,
    action: ListingAction
  ) => void
}) {
  const [current, setCurrent] = React.useState<{
    action: "reject" | "remove"
    listing: Target
  } | null>(null)
  const [open, setOpen] = React.useState(false)

  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (_data, variables) => {
      setOpen(false)
      const [title, description] = SUCCESS[variables.action](
        variables.listing.title
      )
      toast.success(title, { description })
      onDone(variables.listing, updateFor(variables), variables.action)
    },
    onError: (error, { action, listing }) => {
      setOpen(false)
      if (error instanceof ApiError && error.status === 404) {
        toast.info("That listing was already removed")
        onDone(listing, "removed", action)
        return
      }
      toast.error(FAILURE[action], { description: getErrorMessage(error) })
      // 409: its status changed meanwhile; reload the real state.
      if (error instanceof ApiError && error.status === 409) {
        onDone(listing, {}, action)
      }
    },
  })

  const run = React.useCallback(
    (action: ListingAction, listing: Target) => {
      if (action === "reject" || action === "remove") {
        setCurrent({ action, listing })
        setOpen(true)
        return
      }
      mutation.mutate({ action, listing })
    },
    [mutation]
  )

  const pending = mutation.isPending
  const pendingId = pending ? mutation.variables?.listing._id : undefined
  const pendingAction = pending ? mutation.variables?.action : undefined
  const title = current ? `“${current.listing.title}”` : "this listing"
  const confirm = (reason: string) =>
    current &&
    mutation.mutate({
      action: current.action,
      listing: current.listing,
      reason,
    })
  const onOpenChange = (next: boolean) => {
    if (!next) setOpen(false)
  }

  const dialogs = (
    <>
      <ReasonDialog
        open={open && current?.action === "reject"}
        onOpenChange={onOpenChange}
        icon={XCircle}
        title="Reject this listing?"
        description={`The seller sees your reason and can edit ${title} and send it for review again.`}
        label="What needs to change"
        hint="Shown to the seller. Be specific so they can fix it."
        placeholder="e.g. The photos are stock images. Please upload photos of the actual item."
        confirmLabel="Reject listing"
        pendingLabel="Rejecting…"
        pending={pending}
        onConfirm={confirm}
      />
      <ReasonDialog
        open={open && current?.action === "remove"}
        onOpenChange={onOpenChange}
        icon={Trash2}
        title="Remove this listing?"
        description={`${title} is taken off the marketplace for good. Orders that include it keep their details. This can’t be undone.`}
        label="Why is it being removed?"
        hint="Sent to the seller in a notification."
        placeholder="e.g. Counterfeit goods aren’t allowed on Bechedaw."
        confirmLabel="Remove listing"
        pendingLabel="Removing…"
        pending={pending}
        onConfirm={confirm}
      />
    </>
  )

  return { run, dialogs, pendingId, pendingAction }
}
