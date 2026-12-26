import Link from "next/link"
import { UserX } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { ADMIN_USERS_PATH } from "@/lib/admin"

export default function AdminUserNotFound() {
  return (
    <EmptyState
      icon={UserX}
      title="Account not found"
      description="This account doesn’t exist, or it isn’t a buyer or seller account."
    >
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={ADMIN_USERS_PATH} />}
      >
        Back to users
      </Button>
    </EmptyState>
  )
}
