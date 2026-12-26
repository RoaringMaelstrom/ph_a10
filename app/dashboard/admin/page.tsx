import type { Metadata } from "next"
import Link from "next/link"
import {
  ClipboardCheck,
  ReceiptText,
  Shapes,
  ShieldCheck,
  Store,
  Users,
  Wallet,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  ADMIN_CATEGORIES_PATH,
  ADMIN_LISTINGS_PATH,
  ADMIN_ORDERS_PATH,
  ADMIN_SELLERS_PATH,
  ADMIN_TRANSACTIONS_PATH,
  ADMIN_USERS_PATH,
} from "@/lib/admin"
import { requireRole } from "@/lib/dal"

import { OverviewPlaceholder } from "../_components/overview-placeholder"

export const metadata: Metadata = { title: "Admin overview" }

export default async function AdminDashboardPage() {
  const user = await requireRole("admin")

  return (
    <OverviewPlaceholder
      icon={ShieldCheck}
      eyebrow="Admin dashboard"
      title={`Welcome, ${user.name.split(/\s+/)[0]}`}
      description="Review sellers and listings, manage users and categories, and follow orders and payments."
    >
      <Button
        size="lg"
        nativeButton={false}
        render={<Link href={ADMIN_LISTINGS_PATH} />}
      >
        <ClipboardCheck data-icon="inline-start" />
        Review listings
      </Button>
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={ADMIN_SELLERS_PATH} />}
      >
        <Store data-icon="inline-start" />
        Seller applications
      </Button>
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={ADMIN_USERS_PATH} />}
      >
        <Users data-icon="inline-start" />
        Manage users
      </Button>
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={ADMIN_CATEGORIES_PATH} />}
      >
        <Shapes data-icon="inline-start" />
        Categories
      </Button>
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={ADMIN_ORDERS_PATH} />}
      >
        <ReceiptText data-icon="inline-start" />
        Orders
      </Button>
      <Button
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href={ADMIN_TRANSACTIONS_PATH} />}
      >
        <Wallet data-icon="inline-start" />
        Transactions
      </Button>
    </OverviewPlaceholder>
  )
}
