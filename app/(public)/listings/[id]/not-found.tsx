import Link from "next/link"
import { PackageX, Search } from "lucide-react"

import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"

/** A missing or non-public listing. Renders inside the public layout. */
export default function ListingNotFound() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <StatusMessage
        icon={PackageX}
        eyebrow="Listing not found"
        title="This listing isn’t available"
        description="It may have been sold or removed by the seller, or the link is wrong. There’s plenty more to browse."
      >
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/listings" />}
        >
          <Search data-icon="inline-start" />
          Browse listings
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href="/categories" />}
        >
          See categories
        </Button>
      </StatusMessage>
    </main>
  )
}
