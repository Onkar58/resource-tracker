"use client"

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Category } from "@/lib/api/categories"

interface CategoryMultiSelectProps {
  categories: Category[]
  selected: string[]
  onChange: (ids: string[]) => void
}

export function CategoryMultiSelect({
  categories,
  selected,
  onChange,
}: CategoryMultiSelectProps) {
  function toggle(id: string) {
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id]
    )
  }

  if (categories.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No categories yet — create one from the project sidebar.
      </p>
    )
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {categories.map((cat) => {
        const isSelected = selected.includes(cat._id)
        return (
          <button
            key={cat._id}
            type="button"
            onClick={() => toggle(cat._id)}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors",
              isSelected
                ? "bg-foreground text-background border-foreground"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            {isSelected && <Check className="h-3 w-3" />}
            {cat.name}
          </button>
        )
      })}
    </div>
  )
}
