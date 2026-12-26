import type { Metadata } from "next"
import Link from "next/link"
import { CircleX, ReceiptText, SearchX } from "lucide-react"

import { ErrorState } from "@/components/error-state"
import { StatusMessage } from "@/components/status-message"
import { Button } from "@/components/ui/button"
import { requireUser } from "@/lib/dal"
import { verifyPayment } from "@/lib/data/orders"
import {
  checkoutPath,
  orderPathFor,
  ordersPathFor,
  type PaymentVerification,
} from "@/lib/orders"

import { PaymentPending } from "./_components/payment-pending"
import { PaymentReceipt } from "./_components/payment-receipt"

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false },
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col px-4 py-10 sm:px-6 lg:py-14">
      {children}
    </main>
  )
}

/**
 * Stripe sends the buyer here with `?session_id=` after paying. The page
 * asks the API to verify the session rather than trusting the redirect.
 */
export default async function PaymentSuccessPage({
  searchParams,
}: PageProps<"/payment/success">) {
  const user = await requireUser()
  const { session_id } = await searchParams
  const sessionId = typeof session_id === "string" ? session_id : ""
  const ordersHref = ordersPathFor(user.role)

  const ordersButton = (
    <Button
      size="lg"
      variant="outline"
      nativeButton={false}
      render={<Link href={ordersHref} />}
    >
      Go to my orders
    </Button>
  )

  if (!sessionId) {
    return (
      <Shell>
        <StatusMessage
          icon={ReceiptText}
          eyebrow="Payment"
          title="No payment to show"
          description="This page shows a receipt after you pay on Stripe. Your past purchases are in your orders."
        >
          {ordersButton}
        </StatusMessage>
      </Shell>
    )
  }

  let result: PaymentVerification | null
  try {
    result = await verifyPayment(sessionId)
  } catch (error) {
    console.error("[payment] could not verify session:", error)
    return (
      <Shell>
        <ErrorState
          className="mx-auto w-full max-w-2xl"
          title="We couldn’t confirm your payment yet"
          description="If Stripe took the money, your order is safe and will update shortly. Please check your orders before paying again."
        >
          {ordersButton}
        </ErrorState>
      </Shell>
    )
  }

  if (!result) {
    return (
      <Shell>
        <StatusMessage
          icon={SearchX}
          eyebrow="Payment"
          title="We couldn’t find this payment"
          description="The link may be incomplete, or the payment belongs to another account. Your purchases are listed in your orders."
        >
          {ordersButton}
        </StatusMessage>
      </Shell>
    )
  }

  const { status, order, payment } = result

  if (status === "paid") {
    return (
      <Shell>
        <PaymentReceipt
          order={order}
          payment={payment}
          buyerName={user.name ?? ""}
          orderHref={orderPathFor(user.role, order._id)}
        />
      </Shell>
    )
  }

  if (status === "pending") {
    return (
      <Shell>
        <PaymentPending ordersHref={ordersHref} />
      </Shell>
    )
  }

  return (
    <Shell>
      <StatusMessage
        icon={CircleX}
        tone="destructive"
        eyebrow={status === "expired" ? "Checkout expired" : "Payment failed"}
        title="Your payment didn’t go through"
        description="No money was taken. Your order is saved, so you can try again."
      >
        <Button
          size="lg"
          nativeButton={false}
          render={
            <Link
              href={checkoutPath(order.listing._id, order._id)}
              prefetch={false}
            />
          }
        >
          Try again
        </Button>
        {ordersButton}
      </StatusMessage>
    </Shell>
  )
}
