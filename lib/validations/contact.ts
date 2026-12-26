import { z } from "zod"

import { emailSchema } from "@/lib/validations/auth"

export const CONTACT_TOPICS = [
  { value: "general", label: "General question" },
  { value: "buying", label: "Buying or an order" },
  { value: "selling", label: "Selling or my listings" },
  { value: "account", label: "My account" },
  { value: "report", label: "Report a listing or user" },
] as const

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"]

const topicValues = CONTACT_TOPICS.map((topic) => topic.value) as [
  ContactTopic,
  ...ContactTopic[],
]

export const CONTACT_MESSAGE_MIN = 20
export const CONTACT_MESSAGE_MAX = 1000

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name")
    .max(60, "Keep your name under 60 characters"),
  email: emailSchema,
  // The select starts empty (""), so "" is accepted as input but never
  // passes: the pipe only lets a real topic through to the output.
  topic: z
    .union([z.literal(""), z.enum(topicValues)])
    .pipe(z.enum(topicValues, { error: "Choose a topic" })),
  subject: z
    .string()
    .trim()
    .min(4, "Add a short subject")
    .max(100, "Keep the subject under 100 characters"),
  message: z
    .string()
    .trim()
    .min(
      CONTACT_MESSAGE_MIN,
      `Tell us a bit more (at least ${CONTACT_MESSAGE_MIN} characters)`
    )
    .max(
      CONTACT_MESSAGE_MAX,
      `Keep your message under ${CONTACT_MESSAGE_MAX} characters`
    ),
})

export type ContactFormInput = z.input<typeof contactFormSchema>
export type ContactFormValues = z.output<typeof contactFormSchema>

export const newsletterSchema = z.object({ email: emailSchema })
export type NewsletterValues = z.infer<typeof newsletterSchema>
