"use client"

import { Link2, FileText, Paperclip, Image as ImageIcon, Video } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Resource } from "@/lib/api/resources"

const TYPES: Array<{ value: Resource["type"]; label: string; icon: typeof Link2 }> = [
  { value: "LINK", label: "Link", icon: Link2 },
  { value: "NOTE", label: "Note", icon: FileText },
  { value: "FILE", label: "File", icon: Paperclip },
  { value: "IMAGE", label: "Image", icon: ImageIcon },
  { value: "VIDEO", label: "Video", icon: Video },
]

interface ResourceTypeSelectorProps {
  value: Resource["type"]
  onChange: (type: Resource["type"]) => void
  disabled?: boolean
}

export function ResourceTypeSelector({
  value,
  onChange,
  disabled,
}: ResourceTypeSelectorProps) {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {TYPES.map(({ value: type, label, icon: Icon }) => (
        <button
          key={type}
          type="button"
          disabled={disabled}
          onClick={() => onChange(type)}
          className={cn(
            "flex flex-col items-center gap-1 rounded-md border px-2 py-2 text-[11px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
            value === type
              ? "border-foreground bg-foreground text-background"
              : "text-muted-foreground hover:bg-muted"
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </button>
      ))}
    </div>
  )
}
