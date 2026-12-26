import { Badge } from "@/components/ui/badge"
import { conditionLabel, type ListingCondition } from "@/lib/listings"
import { cn } from "@/lib/utils"

const CONDITION_STYLES: Record<ListingCondition, string> = {
  new: "bg-success text-success-foreground",
  "like-new": "bg-primary text-primary-foreground",
  used: "bg-secondary text-secondary-foreground",
  refurbished: "bg-highlight text-highlight-foreground",
}

export function ConditionBadge({
  condition,
  className,
}: {
  condition: ListingCondition
  className?: string
}) {
  return (
    <Badge className={cn(CONDITION_STYLES[condition], className)}>
      {conditionLabel(condition)}
    </Badge>
  )
}
