"use client"

import { useState } from "react"
import { Plus, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CategoryDialog } from "./CategoryDialog"
import { ConfirmDialog } from "@/components/dialogs/ConfirmDialog"
import { CategoryItemSkeleton } from "@/components/skeletons/Skeletons"
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/hooks/useCategories"
import { toast } from "@/hooks/useToast"
import { cn } from "@/lib/utils"
import type { Category } from "@/lib/api/categories"

interface CategoryPanelProps {
  projectId: string
  activeCategory: string | null
  onSelectCategory: (categoryId: string | null) => void
  totalCount: number
  countsByCategory: Record<string, number>
}

export function CategoryPanel({
  projectId,
  activeCategory,
  onSelectCategory,
  totalCount,
  countsByCategory,
}: CategoryPanelProps) {
  const { data: categories, isLoading } = useCategories(projectId)
  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory(projectId)
  const deleteMutation = useDeleteCategory(projectId)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | undefined>()
  const [deletingCategory, setDeletingCategory] = useState<Category | undefined>()

  async function handleSubmit(name: string) {
    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({ id: editingCategory._id, input: { name } })
        toast({ title: "Category renamed" })
      } else {
        await createMutation.mutateAsync({ projectId, name })
        toast({ title: "Category created" })
      }
      setDialogOpen(false)
      setEditingCategory(undefined)
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      })
    }
  }

  async function handleDelete() {
    if (!deletingCategory) return
    try {
      await deleteMutation.mutateAsync(deletingCategory._id)
      if (activeCategory === deletingCategory._id) onSelectCategory(null)
      toast({ title: "Category deleted" })
      setDeletingCategory(undefined)
    } catch (err) {
      toast({
        title: "Couldn't delete category",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      })
    }
  }

  return (
    <>
      <div className="w-[180px] min-w-[180px] border-r px-3 py-4 h-full overflow-y-auto">
        <div className="px-1 pb-2 text-[11px] font-medium text-muted-foreground tracking-wide uppercase">
          Categories
        </div>

        <button
          onClick={() => onSelectCategory(null)}
          className={cn(
            "flex items-center justify-between w-full rounded-md px-2 py-1.5 text-sm mb-0.5 transition-colors",
            activeCategory === null
              ? "bg-blue-50 text-blue-700"
              : "text-muted-foreground hover:bg-muted"
          )}
        >
          <span>All resources</span>
          <span className="text-[11px] opacity-70">{totalCount}</span>
        </button>

        {isLoading ? (
          <div className="space-y-1 mt-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <CategoryItemSkeleton key={i} />
            ))}
          </div>
        ) : (
          categories?.map((cat) => (
            <div
              key={cat._id}
              className={cn(
                "group flex items-center justify-between rounded-md px-2 py-1.5 text-sm cursor-pointer transition-colors",
                activeCategory === cat._id
                  ? "bg-blue-50 text-blue-700"
                  : "text-muted-foreground hover:bg-muted"
              )}
              onClick={() => onSelectCategory(cat._id)}
            >
              <span className="truncate">{cat.name}</span>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[11px] opacity-70 group-hover:hidden">
                  {countsByCategory[cat._id] ?? 0}
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="hidden group-hover:flex p-0.5 rounded hover:bg-background"
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Category options"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation()
                        setEditingCategory(cat)
                        setDialogOpen(true)
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5 mr-2" /> Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeletingCategory(cat)
                      }}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))
        )}

        <button
          onClick={() => {
            setEditingCategory(undefined)
            setDialogOpen(true)
          }}
          className="flex items-center gap-1.5 w-full px-2 py-1.5 mt-1 rounded-md text-xs text-muted-foreground hover:bg-muted transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> New category
        </button>
      </div>

      <CategoryDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingCategory(undefined)
        }}
        category={editingCategory}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deletingCategory}
        onOpenChange={(open) => !open && setDeletingCategory(undefined)}
        title="Delete category?"
        description={`"${deletingCategory?.name}" will be removed from all resources. This can't be undone.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </>
  )
}
