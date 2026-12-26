import { Check, Circle } from "lucide-react"

import { cn } from "@/lib/utils"
import { PASSWORD_RULES } from "@/lib/validations/auth"

/** Live view of the password rules, so errors are prevented, not reported. */
export function PasswordChecklist({
  value,
  id,
}: {
  value: string
  id?: string
}) {
  return (
    <ul
      id={id}
      className="grid gap-1 text-xs sm:grid-cols-3"
      aria-live="polite"
    >
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value)
        return (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-1.5 transition-colors",
              met ? "text-success" : "text-muted-foreground"
            )}
          >
            {met ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Circle className="size-3" aria-hidden="true" />
            )}
            <span>
              {rule.label}
              <span className="sr-only">{met ? " (done)" : " (missing)"}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
