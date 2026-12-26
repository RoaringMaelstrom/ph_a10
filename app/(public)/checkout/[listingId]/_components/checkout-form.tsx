"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Lock } from "lucide-react"
import { Controller, useForm, type FieldPath } from "react-hook-form"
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
import { Textarea } from "@/components/ui/textarea"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import { formatPrice } from "@/lib/format"
import type { CheckoutSession, Order } from "@/lib/orders"
import {
  ADDRESS_LINE_MAX,
  CITY_MAX,
  DELIVERY_NOTE_MAX,
  FULL_NAME_MAX,
  shippingAddressSchema,
  type ShippingAddressBody,
  type ShippingAddressInput,
} from "@/lib/validations/checkout"

const CITIES = [
  "Dhaka",
  "Chattogram",
  "Gazipur",
  "Narayanganj",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Cumilla",
  "Barishal",
  "Rangpur",
  "Mymensingh",
]

const FIELDS = new Set<FieldPath<ShippingAddressInput>>([
  "fullName",
  "phone",
  "addressLine",
  "city",
  "postalCode",
  "note",
])

/** `shippingAddress.city` (API error path) → `city`. */
function fieldForPath(path: string): FieldPath<ShippingAddressInput> | null {
  const name = path.replace(/^shippingAddress\./, "")
  return FIELDS.has(name as FieldPath<ShippingAddressInput>)
    ? (name as FieldPath<ShippingAddressInput>)
    : null
}

/** Only follow a real web address back from the API. */
function isWebUrl(value: unknown): value is string {
  if (typeof value !== "string") return false
  try {
    const { protocol } = new URL(value)
    return protocol === "https:" || protocol === "http:"
  } catch {
    return false
  }
}

type Stage = "idle" | "order" | "redirect"

const BUTTON_LABEL: Record<Exclude<Stage, "idle">, string> = {
  order: "Placing your order…",
  redirect: "Taking you to Stripe…",
}

/**
 * Shipping details, then two calls: `POST /orders` (the API prices it from
 * the database and reuses an unpaid order for the same item) and
 * `POST /payments/checkout-session`, whose URL we follow to Stripe.
 */
export function CheckoutForm({
  listingId,
  price,
  defaults,
}: {
  listingId: string
  price: number
  defaults: ShippingAddressInput
}) {
  const router = useRouter()
  const [stage, setStage] = React.useState<Stage>("idle")
  const busy = stage !== "idle"

  const form = useForm<ShippingAddressInput, unknown, ShippingAddressBody>({
    resolver: zodResolver(shippingAddressSchema),
    mode: "onTouched",
    defaultValues: defaults,
  })

  // Coming back from Stripe with the browser's Back button can restore this
  // page from the back/forward cache, still showing "Taking you to Stripe…".
  React.useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setStage("idle")
    }
    window.addEventListener("pageshow", reset)
    return () => window.removeEventListener("pageshow", reset)
  }, [])

  async function onSubmit(shippingAddress: ShippingAddressBody) {
    setStage("order")
    try {
      const { data: order } = await api.post<Order>(
        "/orders",
        { listingId, shippingAddress },
        { auth: true }
      )
      setStage("redirect")
      const { data: session } = await api.post<CheckoutSession>(
        "/payments/checkout-session",
        { orderId: order._id },
        { auth: true }
      )
      if (!isWebUrl(session?.url)) {
        throw new Error("Stripe didn’t return a payment page. Try again.")
      }
      // Keep the button busy: the page is about to unload.
      window.location.assign(session.url)
    } catch (error) {
      setStage("idle")
      handleError(error)
    }
  }

  function handleError(error: unknown) {
    if (error instanceof ApiError) {
      let mapped = false
      for (const { path, message } of error.errors) {
        const name = fieldForPath(path)
        if (name) {
          form.setError(name, { message })
          mapped = true
        }
      }
      if (mapped) {
        toast.error("Check the highlighted delivery details.")
        return
      }
      // Sold in the meantime, or no longer for sale: the page explains it.
      if (error.status === 409 || error.status === 404) {
        toast.error(error.message || "This item is no longer available.")
        router.refresh()
        return
      }
    }
    toast.error(getErrorMessage(error))
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      aria-label="Delivery details"
      aria-busy={busy}
      className="flex flex-col gap-6"
    >
      <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Delivery details</h2>
          <p className="text-sm text-muted-foreground">
            The seller uses these to send your item. Only they and our support
            team can see them.
          </p>
        </div>

        <fieldset disabled={busy} className="contents">
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="fullName"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="checkout-full-name">
                      Full name
                    </FieldLabel>
                    <Input
                      {...field}
                      id="checkout-full-name"
                      autoComplete="shipping name"
                      maxLength={FULL_NAME_MAX}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="phone"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="checkout-phone">
                      Mobile number
                    </FieldLabel>
                    <Input
                      {...field}
                      id="checkout-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="shipping tel"
                      placeholder="01712 345678"
                      aria-invalid={fieldState.invalid}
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
              name="addressLine"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="checkout-address">Address</FieldLabel>
                  <Input
                    {...field}
                    id="checkout-address"
                    autoComplete="shipping street-address"
                    maxLength={ADDRESS_LINE_MAX}
                    placeholder="House 12, Road 5, Dhanmondi"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="city"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="checkout-city">
                      City or district
                    </FieldLabel>
                    <Input
                      {...field}
                      id="checkout-city"
                      list="checkout-cities"
                      autoComplete="shipping address-level2"
                      maxLength={CITY_MAX}
                      aria-invalid={fieldState.invalid}
                    />
                    <datalist id="checkout-cities">
                      {CITIES.map((city) => (
                        <option key={city} value={city} />
                      ))}
                    </datalist>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="postalCode"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="checkout-postcode">
                      Postcode{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </FieldLabel>
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      id="checkout-postcode"
                      inputMode="numeric"
                      autoComplete="shipping postal-code"
                      maxLength={4}
                      placeholder="1205"
                      aria-invalid={fieldState.invalid}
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
              name="note"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="checkout-note">
                    Note for the seller{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </FieldLabel>
                  <Textarea
                    {...field}
                    value={field.value ?? ""}
                    id="checkout-note"
                    rows={3}
                    maxLength={DELIVERY_NOTE_MAX}
                    placeholder="e.g. Call before delivery, gate code, best time to reach you"
                    aria-invalid={fieldState.invalid}
                    className="resize-y"
                  />
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : (
                    <FieldDescription>
                      Delivery instructions, landmarks or a good time to call.
                    </FieldDescription>
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </fieldset>
      </section>

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          size="lg"
          className="h-12 w-full text-base"
          disabled={busy}
        >
          {busy ? (
            <Loader2
              data-icon="inline-start"
              className="animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Lock data-icon="inline-start" aria-hidden="true" />
          )}
          {busy ? BUTTON_LABEL[stage] : `Pay ${formatPrice(price)}`}
        </Button>
        <p className="text-center text-xs text-pretty text-muted-foreground">
          You’ll finish paying on Stripe. By paying you agree to our{" "}
          <Link
            href="/terms"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            terms
          </Link>
          .
        </p>
        <p role="status" aria-live="polite" className="sr-only">
          {busy ? BUTTON_LABEL[stage] : ""}
        </p>
      </div>
    </form>
  )
}
