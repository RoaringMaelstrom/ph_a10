"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { api, getErrorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"

type WishlistStatus = { saved: boolean }

export const wishlistKeys = {
  all: ["wishlist"] as const,
  status: (listingId: string) => ["wishlist", "status", listingId] as const,
}

/**
 * Save/unsave a listing. Guests are sent to log in and come back here.
 * The toggle is optimistic and rolls back with a toast if the API refuses.
 */
export function WishlistButton({
  listingId,
  signedIn,
  className,
}: {
  listingId: string
  signedIn: boolean
  className?: string
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const key = wishlistKeys.status(listingId)

  const status = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data } = await api.get<WishlistStatus>(
        `/users/me/wishlist/${listingId}`,
        { auth: true }
      )
      return data
    },
    enabled: signedIn,
  })

  const toggle = useMutation({
    mutationFn: async (save: boolean) => {
      const path = `/users/me/wishlist/${listingId}`
      if (save) await api.post(path, undefined, { auth: true })
      else await api.delete(path, { auth: true })
      return save
    },
    onMutate: async (save) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<WishlistStatus>(key)
      queryClient.setQueryData<WishlistStatus>(key, { saved: save })
      return { previous }
    },
    onError: (error, save, context) => {
      // setQueryData(undefined) is a no-op, so restore an explicit value.
      queryClient.setQueryData<WishlistStatus>(
        key,
        context?.previous ?? { saved: !save }
      )
      toast.error(getErrorMessage(error))
    },
    onSuccess: (saved) => {
      toast.success(
        saved ? "Saved to your wishlist" : "Removed from your wishlist"
      )
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: wishlistKeys.all })
    },
  })

  const saved = status.data?.saved ?? false

  function handleClick() {
    if (!signedIn) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/listings/${listingId}`)}`
      )
      return
    }
    toggle.mutate(!saved)
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className={cn("gap-2", className)}
      onClick={handleClick}
      disabled={signedIn && (status.isPending || toggle.isPending)}
      aria-pressed={signedIn ? saved : undefined}
    >
      <Heart
        data-icon="inline-start"
        className={cn(
          "transition-colors",
          saved && "fill-destructive text-destructive"
        )}
        aria-hidden="true"
      />
      {saved ? "Saved" : "Save"}
    </Button>
  )
}
