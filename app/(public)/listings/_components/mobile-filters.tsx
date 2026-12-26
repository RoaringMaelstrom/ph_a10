"use client"

import { SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

/** Filters in a slide-over sheet below the lg breakpoint. */
export function MobileFilters({
  activeCount,
  children,
}: {
  activeCount: number
  children: React.ReactNode
}) {
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="outline" size="lg" className="lg:hidden" />}
      >
        <SlidersHorizontal data-icon="inline-start" aria-hidden="true" />
        Filters
        {activeCount > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground tabular-nums">
            {activeCount}
            <span className="sr-only"> active</span>
          </span>
        )}
      </SheetTrigger>
      <SheetContent side="left" className="w-full gap-0 sm:max-w-sm">
        <SheetHeader className="border-b">
          <SheetTitle className="text-lg font-semibold">Filters</SheetTitle>
          <SheetDescription>Results update as you choose.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
        <SheetFooter className="border-t">
          <SheetClose render={<Button size="lg" className="w-full" />}>
            Show results
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
