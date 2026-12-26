import Link from "next/link"
import { Shapes } from "lucide-react"

import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"

export default function CategoryNotFound() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <StatusMessage
        icon={Shapes}
        eyebrow="Category not found"
        title="We don’t have that category"
        description="It may have been renamed or removed. Pick one from the full list, or browse everything."
      >
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/categories" />}
        >
          See all categories
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href="/listings" />}
        >
          Browse listings
        </Button>
      </StatusMessage>
    </main>
  )
}
