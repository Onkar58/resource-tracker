"use client"

import { useState } from "react"
import { Pencil, Trash2, Download, ExternalLink, MoreVertical } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ResourceTypeBadge } from "./ResourceTypeBadge"
import { formatDate, formatBytes, getDomain } from "@/lib/format"
import { resourcesApi, type Resource } from "@/lib/api/resources"
import { toast } from "@/hooks/useToast"

interface ResourceCardProps {
  resource: Resource
  onEdit: () => void
  onDelete: () => void
}

export function ResourceCard({ resource, onEdit, onDelete }: ResourceCardProps) {
  const [downloading, setDownloading] = useState(false)

  const categories = resource.categoryIds.filter(
    (c): c is { _id: string; name: string } => typeof c === "object"
  )

  async function handleDownload(e: React.MouseEvent) {
    e.stopPropagation()
    setDownloading(true)
    try {
      const { url, fileName } = await resourcesApi.getDownloadUrl(resource._id)
      const a = document.createElement("a")
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (err) {
      toast({
        title: "Couldn't download file",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      })
    } finally {
      setDownloading(false)
    }
  }

  const isFileType = ["FILE", "IMAGE", "VIDEO"].includes(resource.type) && resource.file

  return (
    <div className="group rounded-lg border bg-card p-4 hover:border-foreground/20 transition-colors cursor-pointer" onClick={onEdit}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-sm leading-snug flex-1 min-w-0">
          {resource.type === "LINK" ? (
            <a
              href={resource.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 hover:underline"
            >
              {resource.title}
              <ExternalLink className="h-3 w-3 shrink-0 opacity-50" />
            </a>
          ) : (
            resource.title
          )}
        </h3>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 p-1 rounded hover:bg-muted"
              onClick={(e) => e.stopPropagation()}
              aria-label="Resource options"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit() }}>
              <Pencil className="h-3.5 w-3.5 mr-2" /> Edit
            </DropdownMenuItem>
            {isFileType && (
              <DropdownMenuItem onClick={handleDownload} disabled={downloading}>
                <Download className="h-3.5 w-3.5 mr-2" />
                {downloading ? "Preparing…" : "Download"}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={(e) => { e.stopPropagation(); onDelete() }}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {resource.description && (
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
          {resource.description}
        </p>
      )}

      {resource.type === "NOTE" && resource.content && (
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2 italic">
          {resource.content}
        </p>
      )}

      {resource.type === "LINK" && resource.sourceUrl && (
        <p className="text-[11px] text-muted-foreground mb-3 truncate">
          {getDomain(resource.sourceUrl)}
        </p>
      )}

      {isFileType && resource.file && (
        <p className="text-[11px] text-muted-foreground mb-3">
          {resource.file.fileName} · {formatBytes(resource.file.fileSize)}
        </p>
      )}

      <div className="flex items-center gap-1.5 flex-wrap">
        <ResourceTypeBadge type={resource.type} />
        {categories.map((c) => (
          <span
            key={c._id}
            className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground"
          >
            {c.name}
          </span>
        ))}
        {resource.tags.map((tag) => (
          <span key={tag} className="text-[11px] text-muted-foreground">
            #{tag}
          </span>
        ))}
        <span className="ml-auto text-[11px] text-muted-foreground shrink-0">
          {formatDate(resource.createdAt)}
        </span>
      </div>
    </div>
  )
}
