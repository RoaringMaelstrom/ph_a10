/**
 * Display formatting shared across the app.
 *
 * Prices are whole Bangladeshi Taka. `en-IN` gives the lakh/crore grouping
 * used in Bangladesh (৳12,50,000) while keeping Latin digits.
 */
const takaFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
})

export function formatPrice(amount: number): string {
  return `৳${takaFormatter.format(amount)}`
}

export function formatNumber(value: number): string {
  return takaFormatter.format(value)
}

/**
 * "27 Dec 2026". Pinned to Bangladesh time so a Client Component renders
 * the same date on the server and in the browser (no hydration mismatch).
 */
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

/** "27 Dec 2026, 3:45 pm", in Bangladesh time like `formatDate`. */
const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
})

export function formatDateTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value
  return Number.isNaN(date.getTime()) ? "—" : dateTimeFormatter.format(date)
}
