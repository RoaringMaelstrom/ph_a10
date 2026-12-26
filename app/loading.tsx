import { PageLoader } from "@/components/page-loader"

/** Global fallback while a route segment loads (auth and dashboard pages). */
export default function Loading() {
  return <PageLoader className="min-h-svh" />
}
