"use client"

import * as React from "react"
import Link from "next/link"
import {
  Eye,
  EyeOff,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  categoryListingsHref,
  inCategoryView,
  type AdminCategory,
  type CategoryView,
} from "@/lib/admin"
import { api, ApiError, getErrorMessage } from "@/lib/api"
import { formatDate, formatNumber } from "@/lib/format"
import { categoryPath } from "@/lib/listings"
import { cn } from "@/lib/utils"

import { UpdatingRows } from "../../_components/result-states"
import { useRowUpdates } from "../../_components/use-row-updates"
import { CategoryFormDialog } from "./category-form-dialog"
import { CategoryThumb } from "./category-thumb"

function listingsLabel(count: number): string {
  return `${formatNumber(count)} ${count === 1 ? "listing" : "listings"}`
}

function CategoryCell({ category }: { category: AdminCategory }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <CategoryThumb slug={category.slug} image={category.image} />
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{category.name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {categoryPath(category.slug)}
        </span>
      </div>
    </div>
  )
}

function VisibilityBadge({ category }: { category: AdminCategory }) {
  return category.isActive ? (
    <Badge className="bg-success text-success-foreground">
      <Eye data-icon="inline-start" aria-hidden="true" />
      Shown
    </Badge>
  ) : (
    <Badge variant="outline" className="text-muted-foreground">
      <EyeOff data-icon="inline-start" aria-hidden="true" />
      Hidden
    </Badge>
  )
}

function ListingsCell({ category }: { category: AdminCategory }) {
  if (!category.listingCount) {
    return <span className="text-muted-foreground">None</span>
  }
  return (
    <div className="flex flex-col">
      <Link
        href={categoryListingsHref(category.slug)}
        className="font-medium underline-offset-4 hover:underline"
      >
        {listingsLabel(category.listingCount)}
      </Link>
      <span className="text-xs text-muted-foreground">
        {formatNumber(category.liveCount)} live
      </span>
    </div>
  )
}

export function CategoriesTable({
  categories,
  view,
}: {
  categories: AdminCategory[]
  view: CategoryView
}) {
  const { rows, apply, isRefreshing } = useRowUpdates(categories)
  // The row stays set while a dialog animates closed, so its title holds.
  const [editing, setEditing] = React.useState<AdminCategory | null>(null)
  const [editOpen, setEditOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState<AdminCategory | null>(null)
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [pendingId, setPendingId] = React.useState<string | null>(null)

  /** Applies a saved change, dropping the row if it left this tab. */
  function update(category: AdminCategory, patch: Partial<AdminCategory>) {
    const next = { ...category, ...patch }
    apply(category._id, inCategoryView(view, next) ? patch : "removed")
  }

  async function setVisibility(category: AdminCategory, isActive: boolean) {
    setPendingId(category._id)
    try {
      await api.patch(
        `/categories/${category._id}`,
        { isActive },
        { auth: true }
      )
      toast.success(
        isActive
          ? `“${category.name}” is shown again`
          : `“${category.name}” is hidden`,
        {
          description: isActive
            ? "Buyers can browse it and sellers can choose it."
            : "Its listings stay live, but it’s gone from browsing and the listing form.",
        }
      )
      update(category, { isActive })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setPendingId(null)
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    const category = deleting
    setPendingId(category._id)
    try {
      await api.delete(`/categories/${category._id}`, { auth: true })
      toast.success(`“${category.name}” deleted`)
      setDeleteOpen(false)
      apply(category._id, "removed")
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // Listings were filed under it since the page loaded.
        toast.error("This category has listings now", {
          description: "Hide it instead, or move its listings first.",
        })
        setDeleteOpen(false)
        apply(category._id, {})
      } else {
        toast.error(getErrorMessage(error))
      }
    } finally {
      setPendingId(null)
    }
  }

  function menu(category: AdminCategory) {
    const pending = pendingId === category._id
    const inUse = category.listingCount > 0
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for “${category.name}”`}
              disabled={pending}
            />
          }
        >
          {pending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <MoreHorizontal aria-hidden="true" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="truncate">
              {category.name}
            </DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => {
                setEditing(category)
                setEditOpen(true)
              }}
            >
              <Pencil aria-hidden="true" />
              Edit
            </DropdownMenuItem>
            {category.isActive ? (
              <DropdownMenuItem onClick={() => setVisibility(category, false)}>
                <EyeOff aria-hidden="true" />
                Hide from marketplace
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => setVisibility(category, true)}>
                <Eye aria-hidden="true" />
                Show on marketplace
              </DropdownMenuItem>
            )}
            {category.isActive && (
              <DropdownMenuItem
                render={
                  <Link
                    href={categoryPath(category.slug)}
                    target="_blank"
                    rel="noopener"
                  />
                }
              >
                <Eye aria-hidden="true" />
                View public page
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              disabled={inUse}
              onClick={() => {
                setDeleting(category)
                setDeleteOpen(true)
              }}
            >
              <Trash2 aria-hidden="true" />
              Delete
            </DropdownMenuItem>
            {inUse && (
              <p className="px-2 pb-1.5 text-xs text-muted-foreground">
                It has {listingsLabel(category.listingCount)}, so it can’t be
                deleted. Hide it instead.
              </p>
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  const columns: DataTableColumn<AdminCategory>[] = [
    {
      id: "category",
      header: "Category",
      className: "max-w-64",
      cell: (category) => <CategoryCell category={category} />,
    },
    {
      id: "description",
      header: "Description",
      className: "max-w-72 whitespace-normal",
      cell: (category) =>
        category.description ? (
          <p className="line-clamp-2 text-muted-foreground">
            {category.description}
          </p>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "listings",
      header: "Listings",
      cell: (category) => <ListingsCell category={category} />,
    },
    {
      id: "visibility",
      header: "Visibility",
      cell: (category) => <VisibilityBadge category={category} />,
    },
    {
      id: "created",
      header: "Created",
      className: "text-muted-foreground",
      cell: (category) => (
        <time dateTime={category.createdAt}>
          {formatDate(category.createdAt)}
        </time>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "w-px text-right",
      cell: (category) => (
        <div className="flex justify-end">{menu(category)}</div>
      ),
    },
  ]

  return (
    <>
      {rows.length ? (
        <DataTable
          caption="Marketplace categories"
          columns={columns}
          rows={rows}
          getRowKey={(category) => category._id}
          className={cn(isRefreshing && "opacity-70 transition-opacity")}
          renderCard={(category) => (
            <article className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <CategoryCell category={category} />
                {menu(category)}
              </div>
              {category.description && (
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {category.description}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm">
                <VisibilityBadge category={category} />
                {category.listingCount ? (
                  <Link
                    href={categoryListingsHref(category.slug)}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {listingsLabel(category.listingCount)} ·{" "}
                    {formatNumber(category.liveCount)} live
                  </Link>
                ) : (
                  <span className="text-muted-foreground">No listings</span>
                )}
              </div>
            </article>
          )}
        />
      ) : (
        <UpdatingRows label="Updating categories…" />
      )}

      <CategoryFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        category={editing}
        onSaved={(saved) => editing && update(editing, saved)}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={deleting ? `Delete “${deleting.name}”?` : "Delete category?"}
        description="It disappears from the marketplace for good. No listings use it, so nothing else changes."
        confirmLabel="Delete category"
        pendingLabel="Deleting…"
        destructive
        icon={Trash2}
        pending={deleteOpen && pendingId === deleting?._id}
        onConfirm={confirmDelete}
      />
    </>
  )
}
