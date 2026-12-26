import type { Crumb } from "@/components/breadcrumbs"
import type { SessionUser } from "@/lib/auth"
import { SELLER_PURCHASES_PATH } from "@/lib/orders"
import { SELLER_HOME, SELLER_SUSPENDED_PATH } from "@/lib/seller"
import { BECOME_SELLER_PATH } from "@/lib/seller-application"

/**
 * Any seller can buy, approved or not. The seller dashboard itself is
 * closed to pending and suspended sellers, so their first crumb points to
 * the page they actually get.
 */
function homeCrumb(user: SessionUser): Crumb {
  if (user.sellerStatus !== "approved") {
    return { label: "Application status", href: BECOME_SELLER_PATH }
  }
  if (user.isSuspended) {
    return { label: "Selling paused", href: SELLER_SUSPENDED_PATH }
  }
  return { label: "Dashboard", href: SELLER_HOME }
}

/** Breadcrumbs up to My purchases; `linked` makes the last one a link. */
export function purchasesTrail(user: SessionUser, linked: boolean): Crumb[] {
  return [
    homeCrumb(user),
    linked
      ? { label: "My purchases", href: SELLER_PURCHASES_PATH }
      : { label: "My purchases" },
  ]
}
