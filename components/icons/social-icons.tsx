import type { SVGProps } from "react"

import type { SocialNetwork } from "@/lib/site"

/**
 * Brand glyphs for the footer. lucide no longer ships brand icons (and its
 * old `Twitter` bird is outdated), so these are small hand-made SVGs,
 * including the current X logo.
 */
type IconProps = SVGProps<SVGSVGElement>

const base = {
  viewBox: "0 0 24 24",
  fill: "currentColor",
  "aria-hidden": true,
} as const

export function XLogo(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z" />
    </svg>
  )
}

export function FacebookLogo(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M13.6 22v-7h2.6l.4-3.2h-3V9.9c0-.9.26-1.5 1.56-1.5h1.54V5.55a22 22 0 0 0-2.4-.15c-2.4 0-4 1.45-4 4.1v2.3H7.6V15h2.7v7h3.3Z" />
    </svg>
  )
}

export function InstagramLogo(props: IconProps) {
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.25" cy="6.75" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function YouTubeLogo(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        fillRule="evenodd"
        d="M6.2 4.8h11.6a4.4 4.4 0 0 1 4.4 4.4v5.6a4.4 4.4 0 0 1-4.4 4.4H6.2a4.4 4.4 0 0 1-4.4-4.4V9.2a4.4 4.4 0 0 1 4.4-4.4ZM10 8.9v6.2l5.4-3.1L10 8.9Z"
      />
    </svg>
  )
}

export const SOCIAL_ICONS: Record<
  SocialNetwork,
  (props: IconProps) => React.JSX.Element
> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  x: XLogo,
  youtube: YouTubeLogo,
}
