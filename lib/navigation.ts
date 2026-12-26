import {
  ClipboardCheck,
  ClipboardList,
  FileClock,
  Heart,
  LayoutDashboard,
  Package,
  PauseCircle,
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
  ADMIN_LISTINGS_PATH,
  ADMIN_ORDERS_PATH,
  ADMIN_SELLERS_PATH,
  ADMIN_TRANSACTIONS_PATH,
  ADMIN_USERS_PATH,
} from "@/lib/admin"
import { dashboardPathFor } from "@/lib/auth-redirect"
import { SELLER_PURCHASES_PATH, SELLER_SALES_PATH } from "@/lib/orders"
import { SELLER_SUSPENDED_PATH } from "@/lib/seller"
import { BECOME_SELLER_PATH } from "@/lib/seller-application"
import type { SellerStatus, UserRole } from "@/lib/validations/auth"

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
        {
          href: "/dashboard/admin/profile",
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
            href: "/dashboard/seller/profile",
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
          href: "/dashboard/seller/profile",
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
        { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
        {
          href: "/dashboard/user/profile",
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
