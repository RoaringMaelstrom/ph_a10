"use client"

import * as React from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { HeartOff, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { wishlistKeys } from "@/components/listings/wishlist-button"
import { Button } from "@/components/ui/button"
import { api, getErrorMessage } from "@/lib/api"

/** Removes a saved listing, then reloads the page's data. */
export function RemoveSavedButton({
  listingId,
  title,
}: {
  listingId: string
  title: string
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isRemoving, setIsRemoving] = React.useState(false)
  // Stays pending until the refreshed list, without this card, arrives.
  const [isRefreshing, startRefresh] = React.useTransition()
  const pending = isRemoving || isRefreshing

  async function remove() {
    setIsRemoving(true)
    try {
      await api.delete(`/users/me/wishlist/${listingId}`, { auth: true })
      toast.success("Removed from your wishlist")
      queryClient.invalidateQueries({ queryKey: wishlistKeys.all })
      startRefresh(() => router.refresh())
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={pending}
      onClick={remove}
      aria-label={`Remove “${title}” from your wishlist`}
    >
      {pending ? (
        <Loader2
          className="animate-spin"
          data-icon="inline-start"
          aria-hidden="true"
        />
      ) : (
        <HeartOff data-icon="inline-start" aria-hidden="true" />
      )}
      {pending ? "Removing…" : "Remove"}
    </Button>
  )
}
