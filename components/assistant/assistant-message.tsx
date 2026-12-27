import Link from "next/link"
import { ArrowRight, Bot, MapPin, RotateCcw, TriangleAlert } from "lucide-react"

import { ConditionBadge } from "@/components/listings/condition-badge"
import { ListingThumb } from "@/components/listings/listing-thumb"
import { Button } from "@/components/ui/button"
import {
  assistantSearchHref,
  replyBlocks,
  type AssistantListing,
  type AssistantSearch,
} from "@/lib/assistant"
import { formatPrice } from "@/lib/format"

function AssistantAvatar() {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
    >
      <Bot className="size-4" />
    </span>
  )
}

/** The user's own message, on the right. */
export function UserBubble({ content }: { content: string }) {
  return (
    <li className="flex justify-end">
      <p className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm break-words whitespace-pre-line text-primary-foreground">
        <span className="sr-only">You: </span>
        {content}
      </p>
    </li>
  )
}

/**
 * An assistant reply: the text, then cards for the listings it found and a
 * link to the full results. Cards use the API's listing data, not the text.
 */
export function AssistantBubble({
  content,
  listings,
  search,
  onNavigate,
}: {
  content: string
  listings: AssistantListing[]
  search: AssistantSearch | null
  /** Called when a link is followed, so the panel can close. */
  onNavigate: () => void
}) {
  const showAll = search && search.total > listings.length
  return (
    <li className="flex gap-2.5">
      <AssistantAvatar />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-2 rounded-2xl rounded-tl-md bg-muted px-4 py-2.5 text-sm break-words">
          <span className="sr-only">Bechedaw Assistant: </span>
          {replyBlocks(content).map((block, index) =>
            block.type === "paragraph" ? (
              <p key={index}>{block.text}</p>
            ) : (
              <ul key={index} className="flex list-disc flex-col gap-1 pl-5">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            )
          )}
        </div>

        {listings.length > 0 && (
          <ul
            aria-label={`${listings.length} matching ${listings.length === 1 ? "listing" : "listings"}`}
            className="flex flex-col gap-2"
          >
            {listings.map((listing) => (
              <li key={listing._id}>
                <ListingResult listing={listing} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        )}

        {search && (showAll || listings.length > 0) && (
          <Link
            href={assistantSearchHref(search)}
            onClick={onNavigate}
            className="inline-flex items-center gap-1 self-start rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {showAll
              ? `See all ${search.total} matching listings`
              : "Open these results in Browse"}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </li>
  )
}

/** Compact listing card inside the chat. */
function ListingResult({
  listing,
  onNavigate,
}: {
  listing: AssistantListing
  onNavigate: () => void
}) {
  return (
    <Link
      href={`/listings/${listing._id}`}
      onClick={onNavigate}
      className="group flex items-center gap-3 rounded-xl border bg-card p-2.5 transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <ListingThumb src={listing.image ?? undefined} className="size-16" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-sm font-semibold group-hover:text-primary">
          {listing.title}
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-heading text-sm font-bold tabular-nums">
            <span className="sr-only">Price: </span>
            {formatPrice(listing.price)}
          </span>
          <ConditionBadge condition={listing.condition} />
        </span>
        <span className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {listing.location}
            {listing.category && ` · ${listing.category.name}`}
          </span>
        </span>
      </span>
    </Link>
  )
}

/** Three pulsing dots while the assistant is answering. */
export function TypingIndicator() {
  return (
    <li className="flex gap-2.5">
      <AssistantAvatar />
      <div
        role="status"
        className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-muted px-4 py-3.5"
      >
        <span className="sr-only">Bechedaw Assistant is typing…</span>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            aria-hidden="true"
            className="size-1.5 rounded-full bg-muted-foreground/70 motion-safe:animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </li>
  )
}

/** The request failed: say why and offer to send it again. */
export function AssistantError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <li className="flex gap-2.5">
      <AssistantAvatar />
      <div
        role="alert"
        className="flex min-w-0 flex-1 flex-col items-start gap-2 rounded-2xl rounded-tl-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"
      >
        <p className="flex items-start gap-2 font-medium text-destructive">
          <TriangleAlert
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          {message}
        </p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </li>
  )
}
