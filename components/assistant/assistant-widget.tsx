"use client"

import * as React from "react"
import { Bot, RotateCcw, SendHorizontal, Sparkles } from "lucide-react"
import { toast } from "sonner"

import {
  AssistantBubble,
  AssistantError,
  TypingIndicator,
  UserBubble,
} from "@/components/assistant/assistant-message"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { api, getErrorMessage } from "@/lib/api"
import {
  ASSISTANT_CONTEXT_REPLY,
  ASSISTANT_HISTORY,
  ASSISTANT_MAX_MESSAGE,
  ASSISTANT_TIMEOUT_MS,
  SUGGESTED_PROMPTS,
  type AssistantListing,
  type AssistantReply,
  type AssistantSearch,
  type AssistantTurn,
} from "@/lib/assistant"

type ChatMessage =
  | { id: number; role: "user"; content: string }
  | {
      id: number
      role: "assistant"
      content: string
      listings: AssistantListing[]
      search: AssistantSearch | null
      suggestions: string[]
    }

const TIMEOUT_MESSAGE =
  "The assistant is taking too long to answer. Please try again."

/** The last few messages, in the shape `POST /ai/chat` expects. */
function toTurns(messages: ChatMessage[]): AssistantTurn[] {
  return messages.slice(-ASSISTANT_HISTORY).map((message) => {
    if (message.role === "user")
      return { role: "user", content: message.content }
    const turn: AssistantTurn = {
      role: "assistant",
      content: message.content.slice(0, ASSISTANT_CONTEXT_REPLY),
    }
    if (message.listings.length > 0) {
      turn.listingIds = message.listings.map((listing) => listing._id)
    }
    return turn
  })
}

/**
 * Bechedaw Assistant: a floating button that opens a chat panel. The
 * conversation lives here, outside the panel, so it survives closing the
 * panel and moving between public pages.
 */
export function AssistantWidget() {
  const [open, setOpen] = React.useState(false)
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [input, setInput] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const nextId = React.useRef(0)
  const inputRef = React.useRef<HTMLTextAreaElement>(null)
  const controllerRef = React.useRef<AbortController | null>(null)

  // Stop a request that is still running when the widget goes away.
  React.useEffect(() => () => controllerRef.current?.abort(), [])

  async function ask(history: ChatMessage[]) {
    const controller = new AbortController()
    controllerRef.current = controller
    const timer = setTimeout(() => controller.abort(), ASSISTANT_TIMEOUT_MS)
    setPending(true)
    setError(null)
    try {
      const { data } = await api.post<AssistantReply>(
        "/ai/chat",
        { messages: toTurns(history) },
        { signal: controller.signal }
      )
      if (controllerRef.current !== controller) return
      setMessages((current) => [
        ...current,
        {
          id: nextId.current++,
          role: "assistant",
          content: data.reply,
          listings: data.listings ?? [],
          search: data.search ?? null,
          suggestions: data.suggestions ?? [],
        },
      ])
    } catch (caught) {
      // A newer request or "New chat" replaced this one: drop it quietly.
      if (controllerRef.current !== controller) return
      const message = controller.signal.aborted
        ? TIMEOUT_MESSAGE
        : getErrorMessage(caught)
      setError(message)
      // Top-center keeps it clear of the panel; one id so retries don't stack.
      toast.error(message, { id: "assistant-error", position: "top-center" })
    } finally {
      clearTimeout(timer)
      if (controllerRef.current === controller) {
        controllerRef.current = null
        setPending(false)
      }
    }
  }

  function send(text: string) {
    const content = text.trim().slice(0, ASSISTANT_MAX_MESSAGE)
    if (!content || pending) return
    const history: ChatMessage[] = [
      ...messages,
      { id: nextId.current++, role: "user", content },
    ]
    setMessages(history)
    setInput("")
    void ask(history)
  }

  function retry() {
    if (!pending) void ask(messages)
  }

  function reset() {
    const controller = controllerRef.current
    controllerRef.current = null
    controller?.abort()
    setMessages([])
    setInput("")
    setPending(false)
    setError(null)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            size="lg"
            className="fixed right-4 bottom-4 z-40 size-12 rounded-full shadow-card-hover sm:right-6 sm:bottom-6 sm:w-auto sm:px-5 print:hidden [&_svg:not([class*='size-'])]:size-5"
          />
        }
      >
        <Sparkles aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Ask the assistant</span>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
        // Start in the message box, but don't pop up a phone keyboard.
        initialFocus={(type) => (type === "touch" ? true : inputRef.current)}
      >
        <AssistantPanel
          inputRef={inputRef}
          messages={messages}
          input={input}
          onInputChange={setInput}
          pending={pending}
          error={error}
          onSend={send}
          onRetry={retry}
          onReset={reset}
          onNavigate={() => setOpen(false)}
        />
      </SheetContent>
    </Sheet>
  )
}

/** Inside of the sheet. Mounted only while the panel is open. */
function AssistantPanel({
  inputRef,
  messages,
  input,
  onInputChange,
  pending,
  error,
  onSend,
  onRetry,
  onReset,
  onNavigate,
}: {
  inputRef: React.RefObject<HTMLTextAreaElement | null>
  messages: ChatMessage[]
  input: string
  onInputChange: (value: string) => void
  pending: boolean
  error: string | null
  onSend: (text: string) => void
  onRetry: () => void
  onReset: () => void
  onNavigate: () => void
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const inputId = React.useId()
  const counterId = React.useId()

  // Keep the newest message in view: on open, and whenever one arrives.
  React.useEffect(() => {
    const element = scrollRef.current
    if (!element) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    element.scrollTo({
      top: element.scrollHeight,
      behavior: reduce ? "auto" : "smooth",
    })
  }, [messages.length, pending, error])

  const last = messages.at(-1)
  const followUps =
    !pending && !error && last?.role === "assistant" ? last.suggestions : []
  const remaining = ASSISTANT_MAX_MESSAGE - input.length
  const canSend = input.trim().length > 0 && !pending

  function submit(event?: React.FormEvent) {
    event?.preventDefault()
    if (!canSend) return
    onSend(input)
    inputRef.current?.focus()
  }

  function pick(prompt: string) {
    onSend(prompt)
    inputRef.current?.focus()
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <SheetHeader className="flex-row items-center gap-3 border-b py-3 pr-12 pl-4">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          <Bot className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <SheetTitle className="text-base font-semibold">
            Bechedaw Assistant
          </SheetTitle>
          <SheetDescription className="truncate text-xs">
            Finds listings and answers questions
          </SheetDescription>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
            New chat
          </Button>
        )}
      </SheetHeader>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5">
        {messages.length === 0 ? (
          <Welcome onPick={pick} />
        ) : (
          <ol
            role="log"
            aria-label="Conversation"
            aria-live="polite"
            aria-busy={pending}
            className="flex flex-col gap-4"
          >
            {messages.map((message) =>
              message.role === "user" ? (
                <UserBubble key={message.id} content={message.content} />
              ) : (
                <AssistantBubble
                  key={message.id}
                  content={message.content}
                  listings={message.listings}
                  search={message.search}
                  onNavigate={onNavigate}
                />
              )
            )}
            {pending && <TypingIndicator />}
            {error && !pending && (
              <AssistantError message={error} onRetry={onRetry} />
            )}
          </ol>
        )}

        {followUps.length > 0 && (
          <PromptChips
            label="Suggested follow-ups"
            prompts={followUps}
            onPick={pick}
            className="mt-4 pl-10"
          />
        )}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-1.5 border-t p-3">
        <label htmlFor={inputId} className="sr-only">
          Message Bechedaw Assistant
        </label>
        <div className="flex items-end gap-2">
          <Textarea
            ref={inputRef}
            id={inputId}
            value={input}
            onChange={(event) =>
              onInputChange(event.target.value.slice(0, ASSISTANT_MAX_MESSAGE))
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault()
                submit()
              }
            }}
            placeholder="Ask for an item or a question…"
            rows={1}
            maxLength={ASSISTANT_MAX_MESSAGE}
            aria-describedby={counterId}
            className="max-h-32 min-h-10 resize-none"
          />
          <Button
            type="submit"
            size="icon-lg"
            className="size-10 shrink-0"
            disabled={!canSend}
            aria-label="Send message"
          >
            <SendHorizontal aria-hidden="true" />
          </Button>
        </div>
        <p
          id={counterId}
          className="flex justify-between gap-2 px-1 text-xs text-muted-foreground"
        >
          <span>Answers use live listings. Check details before you buy.</span>
          <span
            className={
              remaining <= 50 ? "text-foreground tabular-nums" : "sr-only"
            }
          >
            {remaining} characters left
          </span>
        </p>
      </form>
    </div>
  )
}

/** First screen: what the assistant does, plus prompts to start with. */
function Welcome({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 rounded-2xl bg-muted px-4 py-3.5 text-sm">
        <p className="font-medium">Hi! I’m the Bechedaw Assistant.</p>
        <p className="text-muted-foreground">
          Tell me what you’re looking for, with a budget or area if you like,
          and I’ll find matching listings. I can also explain conditions,
          payments, reviews and how selling works.
        </p>
      </div>
      <PromptChips
        label="Try asking"
        prompts={SUGGESTED_PROMPTS}
        onPick={onPick}
      />
    </div>
  )
}

function PromptChips({
  label,
  prompts,
  onPick,
  className,
}: {
  label: string
  prompts: readonly string[]
  onPick: (prompt: string) => void
  className?: string
}) {
  const labelId = React.useId()
  return (
    <div className={className}>
      <p
        id={labelId}
        className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        {label}
      </p>
      <ul aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {prompts.map((prompt) => (
          <li key={prompt}>
            <button
              type="button"
              onClick={() => onPick(prompt)}
              className="rounded-full border bg-card px-3 py-1.5 text-left text-sm transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {prompt}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
