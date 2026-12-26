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
