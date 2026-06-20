import { Link2, FileText, Paperclip, Image as ImageIcon, Video } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Resource } from "@/lib/api/resources"

const config: Record<
  Resource["type"],
  { label: string; icon: typeof Link2; className: string }
> = {
  LINK: { label: "Link", icon: Link2, className: "bg-violet-100 text-violet-800" },
  NOTE: { label: "Note", icon: FileText, className: "bg-green-100 text-green-800" },
  FILE: { label: "File", icon: Paperclip, className: "bg-amber-100 text-amber-800" },
  IMAGE: { label: "Image", icon: ImageIcon, className: "bg-pink-100 text-pink-800" },
  VIDEO: { label: "Video", icon: Video, className: "bg-teal-100 text-teal-800" },
}

export function ResourceTypeBadge({
  type,
  showIcon = true,
}: {
  type: Resource["type"]
  showIcon?: boolean
}) {
  const { label, icon: Icon, className } = config[type]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        className
      )}
    >
      {showIcon && <Icon className="h-3 w-3" />}
      {label}
    </span>
  )
}

export { config as resourceTypeConfig }
