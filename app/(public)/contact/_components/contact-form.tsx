"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Loader2, Send } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useSession } from "@/lib/auth-client"
import {
  CONTACT_MESSAGE_MAX,
  CONTACT_TOPICS,
  contactFormSchema,
  type ContactFormInput,
  type ContactFormValues,
} from "@/lib/validations/contact"

const EMPTY: ContactFormInput = {
  name: "",
  email: "",
  topic: "",
  subject: "",
  message: "",
}

/**
 * Contact form with client-side validation. There is no support inbox API
 * yet, so a valid message is acknowledged with a toast and a thank-you note.
 */
export function ContactForm() {
  const reduceMotion = useReducedMotion()
  const { data: session } = useSession()
  const [sentTo, setSentTo] = React.useState<string | null>(null)

  const form = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    mode: "onTouched",
    defaultValues: EMPTY,
  })
  const { isSubmitting, dirtyFields } = form.formState

  // Prefill name and email for signed-in users, without overwriting typing.
  const user = session?.user
  React.useEffect(() => {
    if (!user) return
    if (!dirtyFields.name && !form.getValues("name")) {
      form.setValue("name", user.name)
    }
    if (!dirtyFields.email && !form.getValues("email")) {
      form.setValue("email", user.email)
    }
  }, [user, dirtyFields.name, dirtyFields.email, form])

  async function onSubmit(values: ContactFormValues) {
    await new Promise((resolve) => setTimeout(resolve, 800))
    toast.success("Message sent", {
      description:
        "Thanks for reaching out. We usually reply within one working day.",
    })
    setSentTo(values.email)
    form.reset(EMPTY)
  }

  const messageLength = useWatch({
    control: form.control,
    name: "message",
  }).length

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sentTo ? (
        <motion.div
          key="sent"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          role="status"
          className="flex flex-col items-center gap-4 py-10 text-center"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="size-7" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-2xl font-bold">Thanks, we’ve got it!</h2>
            <p className="max-w-sm text-muted-foreground">
              We’ll reply to{" "}
              <span className="font-medium text-foreground">{sentTo}</span>{" "}
              within one working day.
            </p>
          </div>
          <Button variant="outline" onClick={() => setSentTo(null)}>
            Send another message
          </Button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          noValidate
          onSubmit={form.handleSubmit(onSubmit)}
          aria-label="Contact form"
        >
          <FieldGroup>
            <div className="grid gap-6 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="contact-name">Your name</FieldLabel>
                    <Input
                      {...field}
                      id="contact-name"
                      autoComplete="name"
                      placeholder="Rahim Uddin"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="contact-email">Email</FieldLabel>
                    <Input
                      {...field}
                      id="contact-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              control={form.control}
              name="topic"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="contact-topic">Topic</FieldLabel>
                  <Select
                    items={CONTACT_TOPICS}
                    name={field.name}
                    value={field.value === "" ? null : field.value}
                    onValueChange={(value) => field.onChange(value ?? "")}
                    onOpenChange={(open) => {
                      if (!open) field.onBlur()
                    }}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      id="contact-topic"
                      ref={field.ref}
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="What is this about?" />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {CONTACT_TOPICS.map((topic) => (
                        <SelectItem key={topic.value} value={topic.value}>
                          {topic.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="subject"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="contact-subject">Subject</FieldLabel>
                  <Input
                    {...field}
                    id="contact-subject"
                    placeholder="e.g. Question about my order"
                    aria-invalid={fieldState.invalid}
                    disabled={isSubmitting}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="message"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="contact-message">Message</FieldLabel>
                  <Textarea
                    {...field}
                    id="contact-message"
                    rows={6}
                    maxLength={CONTACT_MESSAGE_MAX}
                    placeholder="Tell us what happened. Include an order or listing link if you have one."
                    aria-invalid={fieldState.invalid}
                    aria-describedby="contact-message-count"
                    disabled={isSubmitting}
                    className="min-h-36 resize-y"
                  />
                  <div className="flex items-start justify-between gap-4">
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription>
                        Please don’t share passwords or card numbers.
                      </FieldDescription>
                    )}
                    <span
                      id="contact-message-count"
                      className="shrink-0 text-xs text-muted-foreground tabular-nums"
                    >
                      {messageLength}/{CONTACT_MESSAGE_MAX}
                    </span>
                  </div>
                </Field>
              )}
            />

            <Field orientation="horizontal">
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                ) : (
                  <Send data-icon="inline-start" />
                )}
                {isSubmitting ? "Sending…" : "Send message"}
              </Button>
            </Field>
          </FieldGroup>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
