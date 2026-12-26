import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Price in Taka (৳). */
export function PriceTag({
  amount,
  className,
}: {
  amount: number
  className?: string
}) {
  return (
    <p
      className={cn(
        "font-heading text-xl font-bold text-foreground tabular-nums",
        className
      )}
    >
      <span className="sr-only">Price: </span>
      {formatPrice(amount)}
    </p>
  )
}
