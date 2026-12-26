"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, LogOut } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { signOut } from "@/lib/auth-client"

export function SignOutButton({
  variant = "outline",
  size = "sm",
  className,
}: Pick<
  React.ComponentProps<typeof Button>,
  "variant" | "size" | "className"
>) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)

  async function handleSignOut() {
    setPending(true)
    const { error } = await signOut()
    if (error) {
      setPending(false)
      toast.error(error.message ?? "Couldn't log you out. Try again.")
      return
    }
    toast.success("You're logged out")
    router.replace("/login")
    router.refresh()
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={handleSignOut}
      disabled={pending}
    >
      {pending ? (
        <Loader2 className="animate-spin" data-icon="inline-start" />
      ) : (
        <LogOut data-icon="inline-start" />
      )}
      Log out
    </Button>
  )
}
