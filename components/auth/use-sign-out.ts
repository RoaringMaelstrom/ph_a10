"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"

import { signOut } from "@/lib/auth-client"

const PROTECTED_PREFIXES = ["/dashboard", "/checkout", "/payment"]

/**
 * Logs out, then leaves protected pages for the home page; on public pages
 * the user stays where they are and the page refreshes as a guest.
 */
export function useSignOut() {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, setPending] = React.useState(false)

  const handleSignOut = React.useCallback(async () => {
    setPending(true)
    const { error } = await signOut()
    if (error) {
      setPending(false)
      toast.error(error.message ?? "Couldn't log you out. Try again.")
      return
    }
    toast.success("You're logged out")
    if (PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
      router.replace("/")
    }
    router.refresh()
    setPending(false)
  }, [pathname, router])

  return { signOut: handleSignOut, pending }
}
