/**
 * Bechedaw Assistant: types and helpers shared by the chat widget.
 *
 * The assistant runs on the API (`POST /ai/chat`, see docs/SERVER_COMMITS.md
 * S14): it reads the request, searches real listings and answers from them.
 * The widget shows listing cards from the returned database fields, never
 * from the reply text, so a title or price can't be made up.
 */

import {
  listingsHref,
  parseListingFilters,
  type ListingCondition,
  type RawSearchParams,
} from "@/lib/listings"

/** Longest message a user can send (the API refuses longer ones). */
export const ASSISTANT_MAX_MESSAGE = 500
/**
 * Earlier assistant replies are sent back as context, cut to this length
 * (replies can be longer than a user message).
 */
export const ASSISTANT_CONTEXT_REPLY = 1500
/** Number of recent messages sent as context with each request. */
export const ASSISTANT_HISTORY = 10
/** Give up on a reply after this long. */
export const ASSISTANT_TIMEOUT_MS = 30_000

/** Prompts offered before the first message. */
export const SUGGESTED_PROMPTS = [
  "Used iPhone under ৳30,000 in Dhaka",
  "How do payments work?",
  "What does “like new” mean?",
  "How do I start selling?",
] as const

/** A listing the assistant found: only fields that are safe to show. */
export type AssistantListing = {
  _id: string
  title: string
  price: number
  condition: ListingCondition
  location: string
  image: string | null
  category: { name: string; slug: string } | null
}

/** The filters the assistant searched with, and how many listings matched. */
export type AssistantSearch = {
  q?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  condition?: ListingCondition[]
  location?: string
  total: number
}

/** `data` of `POST /ai/chat`. */
export type AssistantReply = {
  reply: string
  listings: AssistantListing[]
  search: AssistantSearch | null
  /** Optional follow-up prompts. */
  suggestions?: string[]
}

/** One message of the conversation, as sent to the API. */
export type AssistantTurn = {
  role: "user" | "assistant"
  content: string
  /** Listings shown with an assistant message, for follow-up questions. */
  listingIds?: string[]
}

/**
 * Browse-page link with the assistant's filters. They go through the same
 * parser as the URL, so a bad value is dropped instead of breaking the page.
 */
export function assistantSearchHref(search: AssistantSearch): string {
  const raw: RawSearchParams = {
    q: search.q,
    category: search.category,
    minPrice: search.minPrice?.toString(),
    maxPrice: search.maxPrice?.toString(),
    condition: search.condition?.join(","),
    location: search.location,
  }
  return listingsHref(parseListingFilters(raw))
}

export type ReplyBlock =
  { type: "paragraph"; text: string } | { type: "list"; items: string[] }

const BULLET = /^\s*[-*•]\s+/

/**
 * Splits a reply into paragraphs and bullet lists. The API is asked for
 * plain text, so any Markdown emphasis that slips through is removed.
 */
export function replyBlocks(reply: string): ReplyBlock[] {
  const clean = reply
    .replace(/\*\*|__/g, "")
    .replace(/\r\n?/g, "\n")
    .trim()
  const blocks: ReplyBlock[] = []
  for (const chunk of clean.split(/\n\s*\n/)) {
    const lines = chunk
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
    if (!lines.length) continue
    let paragraph: string[] = []
    let list: string[] = []
    const flushParagraph = () => {
      if (paragraph.length)
        blocks.push({ type: "paragraph", text: paragraph.join(" ") })
      paragraph = []
    }
    const flushList = () => {
      if (list.length) blocks.push({ type: "list", items: list })
      list = []
    }
    for (const line of lines) {
      if (BULLET.test(line)) {
        flushParagraph()
        list.push(line.replace(BULLET, ""))
      } else {
        flushList()
        paragraph.push(line)
      }
    }
    flushParagraph()
    flushList()
  }
  return blocks
}
