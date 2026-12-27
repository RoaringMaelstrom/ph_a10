"use client"

import { MotionConfig, motion } from "motion/react"

const EASE_OUT = [0.22, 1, 0.36, 1] as const

/**
 * Motion settings for a page: visitors who ask for reduced motion get fades
 * without movement. Wrap the page once rather than every animated element.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

const TAGS = { div: motion.div, li: motion.li, section: motion.section }

/**
 * Fades and slides its content up the first time it scrolls into view.
 * In a grid, pass the card's `index` and the widest row's `perRow`: cards
 * stagger within a row and every row starts again, so long lists on small
 * screens never wait for the cards above them. `delay` (seconds) overrides
 * that for one-off elements.
 */
export function Reveal({
  as = "div",
  index = 0,
  perRow = 3,
  delay,
  y = 16,
  className,
  children,
}: {
  as?: keyof typeof TAGS
  index?: number
  perRow?: number
  delay?: number
  y?: number
  className?: string
  children: React.ReactNode
}) {
  const Tag = TAGS[as]
  const wait = delay ?? (index % perRow) * 0.08
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay: wait }}
    >
      {children}
    </Tag>
  )
}
