"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Send } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  newsletterSchema,
  type NewsletterValues,
} from "@/lib/validations/contact"

/**
 * Newsletter sign-up (UI only for now: there is no mailing list backend
 * yet, so a valid address just gets a confirmation toast).
 */
export function NewsletterForm() {
  const [sending, setSending] = React.useState(false)
  const form = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
  })
  const error = form.formState.errors.email

  async function onSubmit(values: NewsletterValues) {
    setSending(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setSending(false)
    form.reset()
    toast.success("You're on the list!", {
      description: `We'll send new arrivals and selling tips to ${values.email}.`,
    })
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex w-full flex-col gap-2"
      aria-label="Newsletter sign-up"
    >
      <div className="flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <Input
          id="newsletter-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "newsletter-error" : undefined}
          disabled={sending}
          className="h-10 bg-background"
          {...form.register("email")}
        />
        <Button type="submit" size="lg" className="h-10" disabled={sending}>
          {sending ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <Send data-icon="inline-start" />
          )}
          Subscribe
        </Button>
      </div>
      {error && (
        <p
          id="newsletter-error"
          role="alert"
          className="text-sm text-destructive"
        >
          {error.message}
        </p>
      )}
    </form>
  )
}
