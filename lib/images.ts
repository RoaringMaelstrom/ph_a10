/** Hosts allowed in next.config.ts `images.remotePatterns`. */
const OPTIMIZED_HOSTS = new Set(["res.cloudinary.com"])

/**
 * Whether next/image may optimize this URL. Anything else (old seed data,
 * a pasted link) is rendered as-is with `unoptimized` instead of failing.
 */
export function canOptimizeImage(src: string): boolean {
  try {
    return OPTIMIZED_HOSTS.has(new URL(src).hostname)
  } catch {
    return false
  }
}
