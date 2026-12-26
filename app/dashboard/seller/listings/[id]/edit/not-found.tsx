import Link from "next/link"
import { SearchX } from "lucide-react"

import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"
import { SELLER_LISTINGS_PATH } from "@/lib/seller"

export default function EditListingNotFound() {
  return (
    <StatusMessage
      icon={SearchX}
      eyebrow="Listing not found"
      title="We couldn’t find that listing"
      description="It may have been deleted, or it belongs to another seller."
    >
      <Button
        nativeButton={false}
        render={<Link href={SELLER_LISTINGS_PATH} />}
      >
        Back to my listings
      </Button>
    </StatusMessage>
  )
}
