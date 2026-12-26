"use client"

import * as React from "react"
import { Loader2, LogOut } from "lucide-react"

import { useSignOut } from "@/components/auth/use-sign-out"
import { Button } from "@/components/ui/button"

export function SignOutButton({
  variant = "outline",
  size = "sm",
  className,
}: Pick<
  React.ComponentProps<typeof Button>,
  "variant" | "size" | "className"
>) {
  const { signOut, pending } = useSignOut()

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={signOut}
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
