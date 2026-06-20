"use client"

import Link from "next/link"
import { MoreVertical, Pencil, Trash2, FolderOpen } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import type { Project } from "@/lib/api/projects"

const DOT_COLORS = [
  "bg-violet-500",
  "bg-teal-500",
  "bg-orange-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-sky-500",
]

function colorForId(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash)
  return DOT_COLORS[Math.abs(hash) % DOT_COLORS.length]
}

interface ProjectCardProps {
  project: Project
  onEdit: () => void
  onDelete: () => void
}

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const date = new Date(project.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

  return (
    <div className="group relative rounded-lg border bg-card p-5 transition-colors hover:border-foreground/20">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/projects/${project._id}`} className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${colorForId(project._id)}`} />
            <h3 className="font-medium text-sm truncate">{project.name}</h3>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2 min-h-[2rem]">
            {project.description || "No description"}
          </p>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
              onClick={(e) => e.preventDefault()}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5 mr-2" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
              <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Link href={`/projects/${project._id}`}>
        <div className="flex items-center justify-between mt-4 pt-3 border-t">
          <span className="text-xs text-muted-foreground">{date}</span>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground transition-colors">
            <FolderOpen className="h-3.5 w-3.5" /> Open
          </span>
        </div>
      </Link>
    </div>
  )
}
