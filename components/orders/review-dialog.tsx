"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { ListingThumb } from "@/components/listings/listing-thumb"
import { StarRatingInput } from "@/components/orders/star-rating-input"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import { sellerDisplayName, type Order } from "@/lib/orders"
import {
  REVIEW_COMMENT_MAX,
  reviewSchema,
  type ReviewBody,
  type ReviewInput,
} from "@/lib/validations/review"

const FIELD_NAMES = ["rating", "comment"] as const
const EMPTY: ReviewInput = { rating: 0, comment: "" }

/**
 * Rate the seller of a delivered order. Stays open until the API accepts
 * the review, so a failure keeps what the buyer wrote. `onDone` runs when
 * the order has a review (just written, or written earlier elsewhere).
 */
export function ReviewDialog({
  order,
  open,
  onOpenChange,
  onDone,
}: {
  order: Order
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone: () => void
}) {
  const form = useForm<ReviewInput, unknown, ReviewBody>({
    resolver: zodResolver(reviewSchema),
    mode: "onTouched",
    defaultValues: EMPTY,
  })
  const { isSubmitting } = form.formState
  const comment = useWatch({ control: form.control, name: "comment" }) ?? ""
  const seller = sellerDisplayName(order)

  useEffect(() => {
    if (open) form.reset(EMPTY)
  }, [open, form])

  async function onSubmit(values: ReviewBody) {
    try {
      await api.post(
        "/reviews",
        { orderId: order._id, ...values },
        { auth: true }
      )
    } catch (error) {
      if (error instanceof ApiError) {
        // Already reviewed, or the order changed: nothing to fix here.
        if (error.status === 409 || error.status === 404) {
          toast.error(error.message)
          onOpenChange(false)
          onDone()
          return
        }
        let mapped = false
        for (const { path, message } of error.errors) {
          const field = FIELD_NAMES.find((key) => path === key)
          if (field) {
            form.setError(field, { message }, { shouldFocus: !mapped })
            mapped = true
          }
        }
        if (mapped) {
          toast.error("Check the highlighted fields.")
          return
        }
      }
      toast.error("Couldn’t post your review", {
        description: getErrorMessage(error),
      })
      return
    }

    toast.success("Thanks for your review", {
      description: seller
        ? `It helps other buyers decide whether to buy from ${seller}.`
        : "It helps other buyers decide.",
    })
    onOpenChange(false)
    onDone()
  }

  const ratingLabelId = `review-rating-label-${order._id}`
  const ratingHintId = `review-rating-hint-${order._id}`
  const commentId = `review-comment-${order._id}`

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={!isSubmitting}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
      >
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid gap-5"
          aria-label="Leave a review"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>Review your purchase</DialogTitle>
            <DialogDescription>
              {seller
                ? `How was buying from ${seller}? Your review appears on their listings.`
                : "How did it go? Your review appears on the seller’s listings."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
            <ListingThumb
              src={order.listing.image ?? undefined}
              className="size-12 rounded-lg"
            />
            <p className="line-clamp-2 min-w-0 text-sm font-medium">
              {order.listing.title}
            </p>
          </div>

          <FieldGroup className="gap-5">
            <Controller
              control={form.control}
              name="rating"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldTitle id={ratingLabelId}>Your rating</FieldTitle>
                  <StarRatingInput
                    ref={field.ref}
                    name={`rating-${order._id}`}
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    onBlur={field.onBlur}
                    disabled={isSubmitting}
                    invalid={fieldState.invalid}
                    labelledBy={ratingLabelId}
                    describedBy={ratingHintId}
                  />
                  <div id={ratingHintId}>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </div>
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="comment"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor={commentId}>Your review</FieldLabel>
                  <Textarea
                    {...field}
                    id={commentId}
                    rows={4}
                    maxLength={REVIEW_COMMENT_MAX}
                    placeholder="Was the item as described? How was the packaging and delivery?"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid || undefined}
                    className="min-h-28 resize-y"
                  />
                  <div className="flex items-start justify-between gap-3">
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription>
                        Keep it about this purchase. Reviews can’t be edited
                        later.
                      </FieldDescription>
                    )}
                    <span
                      className="shrink-0 text-xs text-muted-foreground tabular-nums"
                      aria-hidden="true"
                    >
                      {comment.length}/{REVIEW_COMMENT_MAX}
                    </span>
                  </div>
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={isSubmitting}
            >
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              )}
              {isSubmitting ? "Posting…" : "Post review"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
