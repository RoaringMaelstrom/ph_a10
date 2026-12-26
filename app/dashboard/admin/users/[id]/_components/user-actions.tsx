"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { AdminUser } from "@/lib/admin"
import { cn } from "@/lib/utils"

import { ACCOUNT_ACTION } from "../../../_components/account-actions-menu"
import {
  accountActionsFor,
  useAccountModeration,
} from "../../../_components/use-account-moderation"

/** Moderation buttons of the user details page. */
export function UserActions({ user }: { user: AdminUser }) {
  const router = useRouter()
  const [isRefreshing, startRefresh] = useTransition()
  const { request, dialogs, pendingId, pendingAction } = useAccountModeration({
    onDone: () => startRefresh(() => router.refresh()),
  })
  const busy = Boolean(pendingId) || isRefreshing

  return (
    <div className="flex flex-wrap gap-2">
      {accountActionsFor(user).map((action) => {
        const { label, icon: Icon, destructive } = ACCOUNT_ACTION[action]
        return (
          <Button
            key={action}
            variant="outline"
            disabled={busy}
            onClick={() => request(action, user)}
            className={cn(
              destructive &&
                "text-destructive hover:bg-destructive/10 hover:text-destructive"
            )}
          >
            {pendingAction === action ? (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            ) : (
              <Icon data-icon="inline-start" />
            )}
            {label}
          </Button>
        )
      })}
      {dialogs}
    </div>
  )
}
