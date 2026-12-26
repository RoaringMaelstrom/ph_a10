"use client"

import * as React from "react"
import { Loader2, type LucideIcon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import {
  MODERATION_REASON_MAX,
  moderationReasonSchema,
} from "@/lib/validations/admin"

/**
 * "Why?" dialog for actions the affected person must understand: rejecting
 * an application or listing, removing a listing, banning or suspending. The
 * reason is required and validated with the same rules as the API. Like
 * ConfirmDialog, it stays open until the caller closes it, so a failure
 * keeps what the admin wrote.
 */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  hint,
  placeholder,
  confirmLabel,
  pendingLabel,
  pending = false,
  icon: Icon,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  label: string
  hint?: string
  placeholder?: string
  confirmLabel: string
  pendingLabel?: string
  pending?: boolean
  icon?: LucideIcon
  onConfirm: (reason: string) => void
}) {
  const id = React.useId()
  const [reason, setReason] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  // Start empty each time the dialog opens.
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setReason("")
      setError(null)
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const parsed = moderationReasonSchema.safeParse(reason)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Add a reason")
      textareaRef.current?.focus()
      return
    }
    onConfirm(parsed.data)
  }

  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <AlertDialogContent initialFocus={textareaRef}>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <AlertDialogHeader>
            {Icon && (
              <AlertDialogMedia className="bg-destructive/10 text-destructive">
                <Icon aria-hidden="true" />
              </AlertDialogMedia>
            )}
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description && (
              <AlertDialogDescription>{description}</AlertDialogDescription>
            )}
          </AlertDialogHeader>

          <Field data-invalid={Boolean(error) || undefined}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Textarea
              ref={textareaRef}
              id={id}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                if (error) setError(null)
              }}
              placeholder={placeholder}
              rows={4}
              maxLength={MODERATION_REASON_MAX}
              disabled={pending}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? `${errorId} ${hintId}` : hintId}
              className="min-h-24 resize-y"
            />
            <div className="flex items-start justify-between gap-3">
              <FieldDescription id={hintId}>
                {hint ?? "They’ll see this in their notification."}
              </FieldDescription>
              <span
                className="shrink-0 text-xs text-muted-foreground tabular-nums"
                aria-hidden="true"
              >
                {reason.length}/{MODERATION_REASON_MAX}
              </span>
            </div>
            {error && <FieldError id={errorId}>{error}</FieldError>}
          </Field>

          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={pending}>
              Cancel
            </AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending && (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              )}
              {pending ? (pendingLabel ?? confirmLabel) : confirmLabel}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
