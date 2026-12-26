import type { ShippingAddress } from "@/lib/orders"

/** A shipping address as a postal block, for receipts and order pages. */
export function ShippingAddressView({ address }: { address: ShippingAddress }) {
  return (
    <address className="flex flex-col gap-0.5 text-sm not-italic">
      <span className="font-medium">{address.fullName}</span>
      <span className="break-words text-muted-foreground">
        {address.addressLine}
      </span>
      <span className="text-muted-foreground">
        {[address.city, address.postalCode].filter(Boolean).join(" ")}
      </span>
      <span className="text-muted-foreground tabular-nums">
        {address.phone}
      </span>
      {address.note && (
        <span className="mt-1 break-words text-muted-foreground">
          Note: {address.note}
        </span>
      )}
    </address>
  )
}
