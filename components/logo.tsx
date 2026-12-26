import Link from "next/link"

import { cn } from "@/lib/utils"

/** Price-tag mark: the brand's "pre-owned goods, fairly priced" symbol. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <path
        d="M4 6.5A2.5 2.5 0 0 1 6.5 4h9.46a2.5 2.5 0 0 1 1.77.73l9.54 9.54a2.5 2.5 0 0 1 0 3.54l-9.46 9.46a2.5 2.5 0 0 1-3.54 0L4.73 17.73A2.5 2.5 0 0 1 4 15.96V6.5Z"
        className="fill-primary"
      />
      <circle cx="10.5" cy="10.5" r="2.75" className="fill-highlight" />
      <path
        d="m13.5 19.5 6-6"
        strokeWidth="2.25"
        strokeLinecap="round"
        className="stroke-primary-foreground/80"
      />
    </svg>
  )
}

export function Logo({
  className,
  href = "/",
  showWordmark = true,
}: {
  className?: string
  href?: string | null
  showWordmark?: boolean
}) {
  const content = (
    <>
      <LogoMark />
      {showWordmark && (
        <span className="font-heading text-xl font-bold tracking-tight">
          Bechedaw<span className="text-primary">.com</span>
        </span>
      )}
    </>
  )

  const classes = cn("inline-flex items-center gap-2", className)

  if (href === null) return <span className={classes}>{content}</span>

  return (
    <Link href={href} className={classes} aria-label="Bechedaw.com home">
      {content}
    </Link>
  )
}
