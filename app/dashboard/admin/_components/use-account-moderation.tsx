"use client"

import * as React from "react"
import { useMutation } from "@tanstack/react-query"
import { Ban, PauseCircle, PlayCircle, Store, UserCheck } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/confirm-dialog"
import type { AdminUser } from "@/lib/admin"
import { api, ApiError, getErrorMessage } from "@/lib/api"

import { ReasonDialog } from "./reason-dialog"

export type AccountAction =
  "ban" | "unban" | "promote" | "suspend" | "reinstate"

type Target = Pick<AdminUser, "_id" | "name">
type Request = { action: AccountAction; user: Target }

/** What each action changes on the row once the API agrees. */
const PATCH: Record<AccountAction, Partial<AdminUser>> = {
  ban: { isBanned: true },
  unban: { isBanned: false },
  promote: { role: "seller", sellerStatus: "approved", isSuspended: false },
  suspend: { isSuspended: true },
  reinstate: { isSuspended: false },
}

function send({ action, user }: Request, reason?: string) {
  const id = encodeURIComponent(user._id)
  switch (action) {
    case "ban":
    case "unban":
      return api.patch(
        `/admin/users/${id}/ban`,
        { banned: action === "ban", reason },
        { auth: true }
      )
    case "promote":
      return api.patch(`/admin/users/${id}/promote`, undefined, { auth: true })
    case "suspend":
    case "reinstate":
      return api.patch(
        `/admin/sellers/${id}/suspend`,
        { suspended: action === "suspend", reason },
        { auth: true }
      )
  }
}

const SUCCESS: Record<AccountAction, (name: string) => [string, string]> = {
  ban: (name) => [
    `${name} is banned`,
    "They’re signed out and can’t log in again until you unban them.",
  ],
  unban: (name) => [`${name} is unbanned`, "They can log in again."],
  promote: (name) => [
    `${name} is now a seller`,
    "They can list items right away. We’ve let them know.",
  ],
  suspend: (name) => [
    `${name}’s selling is paused`,
    "Their listings are hidden from the marketplace. They can still buy.",
  ],
  reinstate: (name) => [
    `${name} can sell again`,
    "Their live listings are back on the marketplace.",
  ],
}

const FAILURE: Record<AccountAction, string> = {
  ban: "Couldn’t ban this account",
  unban: "Couldn’t unban this account",
  promote: "Couldn’t make them a seller",
  suspend: "Couldn’t pause their selling",
  reinstate: "Couldn’t reinstate this seller",
}

/**
 * Ban / unban, promote to seller and suspend / reinstate, with the dialog
 * each one needs. One instance serves a whole table: call `request(action,
 * user)` from a row and render `dialogs` once.
 */
export function useAccountModeration({
  onDone,
}: {
  onDone: (user: Target, patch: Partial<AdminUser>) => void
}) {
  // `current` outlives `open` so a dialog keeps its text while closing.
  const [current, setCurrent] = React.useState<Request | null>(null)
  const [open, setOpen] = React.useState(false)

  const mutation = useMutation({
    mutationFn: ({ request, reason }: { request: Request; reason?: string }) =>
      send(request, reason),
    onSuccess: (_data, { request: { action, user } }) => {
      setOpen(false)
      const [title, description] = SUCCESS[action](user.name)
      toast.success(title, { description })
      onDone(user, PATCH[action])
    },
    onError: (error, { request: { action, user } }) => {
      setOpen(false)
      toast.error(FAILURE[action], { description: getErrorMessage(error) })
      // The account changed or vanished meanwhile: show its real state.
      if (error instanceof ApiError && [404, 409].includes(error.status)) {
        onDone(user, {})
      }
    },
  })

  const request = React.useCallback((action: AccountAction, user: Target) => {
    setCurrent({ action, user })
    setOpen(true)
  }, [])

  const pending = mutation.isPending
  const pendingId = pending ? mutation.variables?.request.user._id : undefined
  const pendingAction = pending ? mutation.variables?.request.action : undefined
  const name = current?.user.name ?? "this account"
  const confirm = (reason?: string) =>
    current && mutation.mutate({ request: current, reason })
  const isOpen = (action: AccountAction) => open && current?.action === action
  const onOpenChange = (next: boolean) => {
    if (!next) setOpen(false)
  }

  const dialogs = (
    <>
      <ReasonDialog
        open={isOpen("ban")}
        onOpenChange={onOpenChange}
        icon={Ban}
        title={`Ban ${name}?`}
        description="They’ll be signed out everywhere and can’t log in, buy or sell. Their listings are hidden. You can unban them later."
        label="Reason for the ban"
        hint="Kept on the account and sent to them by email."
        placeholder="e.g. Repeated fake listings reported by buyers"
        confirmLabel="Ban account"
        pendingLabel="Banning…"
        pending={pending}
        onConfirm={confirm}
      />
      <ReasonDialog
        open={isOpen("suspend")}
        onOpenChange={onOpenChange}
        icon={PauseCircle}
        title={`Pause ${name}’s selling?`}
        description="Their listings are hidden and they can’t list or sell until you reinstate them. They can still log in and buy."
        label="Reason for the suspension"
        placeholder="e.g. Several buyers reported items not as described"
        confirmLabel="Pause selling"
        pendingLabel="Pausing…"
        pending={pending}
        onConfirm={confirm}
      />
      <ConfirmDialog
        open={isOpen("unban")}
        onOpenChange={onOpenChange}
        icon={UserCheck}
        title={`Unban ${name}?`}
        description="They’ll be able to log in again. Listings hidden by the ban stay hidden until they’re reviewed."
        confirmLabel="Unban account"
        pendingLabel="Unbanning…"
        pending={pending}
        onConfirm={() => confirm()}
      />
      <ConfirmDialog
        open={isOpen("promote")}
        onOpenChange={onOpenChange}
        icon={Store}
        title={`Make ${name} a seller?`}
        description="They become an approved seller straight away, without an application, and can start listing items. Any pending application is approved too."
        confirmLabel="Make seller"
        pendingLabel="Updating…"
        pending={pending}
        onConfirm={() => confirm()}
      />
      <ConfirmDialog
        open={isOpen("reinstate")}
        onOpenChange={onOpenChange}
        icon={PlayCircle}
        title={`Let ${name} sell again?`}
        description="Their approved listings return to the marketplace and they can list new items."
        confirmLabel="Reinstate seller"
        pendingLabel="Reinstating…"
        pending={pending}
        onConfirm={() => confirm()}
      />
    </>
  )

  return { request, dialogs, pendingId, pendingAction }
}

/** Which account actions make sense for this user right now. */
export function accountActionsFor(
  user: Pick<AdminUser, "role" | "sellerStatus" | "isBanned" | "isSuspended">
): AccountAction[] {
  const actions: AccountAction[] = []
  if (user.role === "user" && !user.isBanned) actions.push("promote")
  if (
    user.role === "seller" &&
    user.sellerStatus === "approved" &&
    !user.isBanned
  ) {
    actions.push(user.isSuspended ? "reinstate" : "suspend")
  }
  actions.push(user.isBanned ? "unban" : "ban")
  return actions
}
