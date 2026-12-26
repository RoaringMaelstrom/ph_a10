import Link from "next/link"
import { SearchX } from "lucide-react"

import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"
import { SELLER_HOME } from "@/lib/seller"

export default function EditListingNotFound() {
  return (
    <StatusMessage
      icon={SearchX}
      eyebrow="Listing not found"
      title="We couldn’t find that listing"
      description="It may have been deleted, or it belongs to another seller."
    >
      <Button nativeButton={false} render={<Link href={SELLER_HOME} />}>
        Back to dashboard
      </Button>
    </StatusMessage>
  )
}
