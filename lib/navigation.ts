import {
  Bell,
  ClipboardCheck,
  ClipboardList,
  FileClock,
  Heart,
  LayoutDashboard,
  Package,
  PauseCircle,
  PlusCircle,
  ReceiptText,
  Settings,
  Shapes,
  ShoppingBag,
  Star,
  Store,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import {
  ADMIN_CATEGORIES_PATH,
  ADMIN_HOME,
  ADMIN_LISTINGS_PATH,
  ADMIN_ORDERS_PATH,
  ADMIN_REVIEWS_PATH,
  ADMIN_SELLERS_PATH,
  ADMIN_TRANSACTIONS_PATH,
  ADMIN_USERS_PATH,
} from "@/lib/admin"
import { dashboardPathFor } from "@/lib/auth-redirect"
import { NOTIFICATIONS_PATH } from "@/lib/notifications"
import {
  BUYER_HOME,
  BUYER_ORDERS_PATH,
  SELLER_PURCHASES_PATH,
  SELLER_SALES_PATH,
} from "@/lib/orders"
import {
  ADMIN_PROFILE_PATH,
  profilePathFor,
  SELLER_PROFILE_PATH,
  USER_PROFILE_PATH,
} from "@/lib/profile"
import { MY_REVIEWS_PATH } from "@/lib/reviews"
import {
  NEW_LISTING_PATH,
  SELLER_HOME,
  SELLER_LISTINGS_PATH,
  SELLER_SUSPENDED_PATH,
} from "@/lib/seller"
import { BECOME_SELLER_PATH } from "@/lib/seller-application"
import type { SellerStatus, UserRole } from "@/lib/validations/auth"
import { WISHLIST_PATH } from "@/lib/wishlist"

/** Site-wide links (navbar, mobile menu, footer). */
export const MAIN_NAV = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
] as const

export type NavLink = { href: string; label: string; icon: LucideIcon }

/** `/` only matches itself; other links also match their sub-pages. */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * Account menu items for the profile dropdown, by role. Pending or rejected
 * sellers can still buy, so they keep their orders but get the application
 * status instead of the seller tools; suspended sellers likewise get an
 * explanation instead.
 */
export function accountMenuFor(user: {
  role?: UserRole | string | null
  sellerStatus?: SellerStatus | string | null
  isSuspended?: boolean | null
}): NavLink[] {
  const dashboard: NavLink = {
    href: dashboardPathFor(user.role),
    label: "Dashboard",
    icon: LayoutDashboard,
  }

  switch (user.role) {
    case "admin":
      return [
        dashboard,
        { href: ADMIN_USERS_PATH, label: "Users", icon: Users },
        { href: ADMIN_SELLERS_PATH, label: "Sellers", icon: Store },
        {
          href: ADMIN_LISTINGS_PATH,
          label: "Listings",
          icon: ClipboardCheck,
        },
        { href: ADMIN_CATEGORIES_PATH, label: "Categories", icon: Shapes },
        { href: ADMIN_ORDERS_PATH, label: "All Orders", icon: ReceiptText },
        {
          href: ADMIN_TRANSACTIONS_PATH,
          label: "Transactions",
          icon: Wallet,
        },
        { href: ADMIN_REVIEWS_PATH, label: "Reviews", icon: Star },
        {
          href: ADMIN_PROFILE_PATH,
          label: "Profile Settings",
          icon: Settings,
        },
      ]

    case "seller":
      if (user.sellerStatus !== "approved" || user.isSuspended) {
        return [
          user.isSuspended && user.sellerStatus === "approved"
            ? {
                href: SELLER_SUSPENDED_PATH,
                label: "Selling Paused",
                icon: PauseCircle,
              }
            : {
                href: BECOME_SELLER_PATH,
                label: "Application Status",
                icon: FileClock,
              },
          {
            href: SELLER_PURCHASES_PATH,
            label: "My Purchases",
            icon: ShoppingBag,
          },
          {
            href: SELLER_PROFILE_PATH,
            label: "Profile Settings",
            icon: Settings,
          },
        ]
      }
      return [
        dashboard,
        {
          href: "/dashboard/seller/listings",
          label: "My Listings",
          icon: Package,
        },
        { href: SELLER_SALES_PATH, label: "My Sales", icon: ClipboardList },
        {
          href: SELLER_PURCHASES_PATH,
          label: "My Purchases",
          icon: ShoppingBag,
        },
        {
          href: SELLER_PROFILE_PATH,
          label: "Profile Settings",
          icon: Settings,
        },
      ]

    default:
      return [
        dashboard,
        {
          href: "/dashboard/user/orders",
          label: "My Orders",
          icon: ShoppingBag,
        },
        { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
        { href: WISHLIST_PATH, label: "Wishlist", icon: Heart },
        {
          href: USER_PROFILE_PATH,
          label: "Profile Settings",
          icon: Settings,
        },
        {
          href: BECOME_SELLER_PATH,
          label: "Become a Seller",
          icon: Store,
        },
      ]
  }
}

/** Cookie the sidebar writes when it is expanded or collapsed (components/ui/sidebar.tsx). */
export const SIDEBAR_STATE_COOKIE = "sidebar_state"

export type DashboardNavItem = NavLink & {
  /** Only active on this exact path, not on its sub-pages (overview pages). */
  exact?: boolean
  /** Show the unread notifications count next to the item. */
  unreadBadge?: boolean
}

export type DashboardNavGroup = { label: string; items: DashboardNavItem[] }

type DashboardUser = Parameters<typeof accountMenuFor>[0]

const NOTIFICATIONS_ITEM: DashboardNavItem = {
  href: NOTIFICATIONS_PATH,
  label: "Notifications",
  icon: Bell,
  unreadBadge: true,
}

/**
 * Dashboard sidebar sections, by role. Only pages that exist are listed;
 * sellers who aren't approved (or are suspended) keep their purchases and
 * see their application or suspension status instead of the seller tools.
 */
export function dashboardNavFor(user: DashboardUser): DashboardNavGroup[] {
  const account: DashboardNavGroup = {
    label: "Account",
    items: [
      NOTIFICATIONS_ITEM,
      {
        href: profilePathFor(user.role),
        label: "Profile settings",
        icon: Settings,
      },
    ],
  }

  switch (user.role) {
    case "admin":
      return [
        {
          label: "Overview",
          items: [
            {
              href: ADMIN_HOME,
              label: "Dashboard",
              icon: LayoutDashboard,
              exact: true,
            },
          ],
        },
        {
          label: "Marketplace",
          items: [
            { href: ADMIN_USERS_PATH, label: "Users", icon: Users },
            { href: ADMIN_SELLERS_PATH, label: "Sellers", icon: Store },
            {
              href: ADMIN_LISTINGS_PATH,
              label: "Listings",
              icon: ClipboardCheck,
            },
            { href: ADMIN_CATEGORIES_PATH, label: "Categories", icon: Shapes },
            { href: ADMIN_REVIEWS_PATH, label: "Reviews", icon: Star },
          ],
        },
        {
          label: "Orders & payments",
          items: [
            { href: ADMIN_ORDERS_PATH, label: "Orders", icon: ReceiptText },
            {
              href: ADMIN_TRANSACTIONS_PATH,
              label: "Transactions",
              icon: Wallet,
            },
          ],
        },
        account,
      ]

    case "seller": {
      const purchases: DashboardNavGroup = {
        label: "Buying",
        items: [
          {
            href: SELLER_PURCHASES_PATH,
            label: "My purchases",
            icon: ShoppingBag,
          },
        ],
      }

      if (user.sellerStatus !== "approved" || user.isSuspended) {
        const status: DashboardNavItem =
          user.isSuspended && user.sellerStatus === "approved"
            ? {
                href: SELLER_SUSPENDED_PATH,
                label: "Selling paused",
                icon: PauseCircle,
              }
            : {
                href: BECOME_SELLER_PATH,
                label: "Application status",
                icon: FileClock,
              }
        return [{ label: "Selling", items: [status] }, purchases, account]
      }

      return [
        {
          label: "Overview",
          items: [
            {
              href: SELLER_HOME,
              label: "Dashboard",
              icon: LayoutDashboard,
              exact: true,
            },
          ],
        },
        {
          label: "Selling",
          items: [
            { href: SELLER_LISTINGS_PATH, label: "My listings", icon: Package },
            {
              href: NEW_LISTING_PATH,
              label: "Add a listing",
              icon: PlusCircle,
            },
            { href: SELLER_SALES_PATH, label: "My sales", icon: ClipboardList },
          ],
        },
        purchases,
        account,
      ]
    }

    default:
      return [
        {
          label: "Overview",
          items: [
            {
              href: BUYER_HOME,
              label: "Dashboard",
              icon: LayoutDashboard,
              exact: true,
            },
          ],
        },
        {
          label: "Buying",
          items: [
            { href: BUYER_ORDERS_PATH, label: "My orders", icon: ShoppingBag },
            { href: WISHLIST_PATH, label: "Wishlist", icon: Heart },
            { href: MY_REVIEWS_PATH, label: "My reviews", icon: Star },
          ],
        },
        {
          label: "Selling",
          items: [
            { href: BECOME_SELLER_PATH, label: "Become a seller", icon: Store },
          ],
        },
        account,
      ]
  }
}

/**
 * The sidebar item for the current page: the longest matching href, so
 * "Add a listing" wins over "My listings" on the create page while an
 * order's details still highlight "My orders".
 */
export function activeDashboardHref(
  pathname: string,
  groups: DashboardNavGroup[]
): string | null {
  let best: string | null = null
  for (const { items } of groups) {
    for (const { href, exact } of items) {
      const matches = exact ? pathname === href : isActivePath(pathname, href)
      if (matches && (!best || href.length > best.length)) best = href
    }
  }
  return best
}

export const ROLE_LABEL: Record<string, string> = {
  user: "Buyer",
  seller: "Seller",
  admin: "Admin",
}

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  )
}
