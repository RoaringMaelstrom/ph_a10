import { Loader2 } from "lucide-react"

export default function PaymentSuccessLoading() {
  return (
    <main
      className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-24 text-center"
      role="status"
    >
      <Loader2
        className="size-10 animate-spin text-primary"
        aria-hidden="true"
      />
      <div className="flex flex-col gap-1">
        <p className="text-lg font-semibold">Confirming your payment…</p>
        <p className="text-sm text-muted-foreground">
          This takes a few seconds. Please don’t close or refresh the page.
        </p>
      </div>
    </main>
  )
}
