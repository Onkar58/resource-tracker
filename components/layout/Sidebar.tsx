"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Plus, MoreHorizontal, Pencil, Trash2, Boxes } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProjectDialog } from "@/components/projects/ProjectDialog"
import { ConfirmDialog } from "@/components/dialogs/ConfirmDialog"
import {
  useProjects,
  useCreateProject,
  useUpdateProject,
  useDeleteProject,
} from "@/hooks/useProjects"
import { toast } from "@/hooks/useToast"
import { cn } from "@/lib/utils"
import type { Project } from "@/lib/api/projects"
import type { CreateProjectInput } from "@/lib/validators"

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

export function Sidebar() {
  const pathname = usePathname()
  const { data: projects, isLoading } = useProjects()
  const createMutation = useCreateProject()
  const updateMutation = useUpdateProject()
  const deleteMutation = useDeleteProject()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>()
  const [deletingProject, setDeletingProject] = useState<Project | undefined>()

  async function handleSubmit(data: CreateProjectInput) {
    try {
      if (editingProject) {
        await updateMutation.mutateAsync({ id: editingProject._id, input: data })
        toast({ title: "Project updated" })
      } else {
        await createMutation.mutateAsync(data)
        toast({ title: "Project created" })
      }
      setDialogOpen(false)
      setEditingProject(undefined)
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      })
    }
  }

  async function handleDelete() {
    if (!deletingProject) return
    try {
      await deleteMutation.mutateAsync(deletingProject._id)
      toast({ title: "Project deleted" })
      setDeletingProject(undefined)
    } catch (err) {
      toast({
        title: "Couldn't delete project",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      })
    }
  }

  return (
    <>
      <aside className="w-[220px] min-w-[220px] h-screen border-r bg-muted/30 flex flex-col py-4 sticky top-0">
        <Link href="/projects" className="flex items-center gap-2 px-4 pb-4 mb-1">
          <Boxes className="h-4 w-4" />
          <span className="font-semibold text-sm">Resource Tracker</span>
        </Link>

        <div className="px-4 pb-2 text-[11px] font-medium text-muted-foreground tracking-wide uppercase">
          Projects
        </div>

        <nav className="flex-1 overflow-y-auto px-2">
          {isLoading ? (
            <div className="space-y-1 px-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-7 rounded-md bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            projects?.map((project) => {
              const isActive = pathname === `/projects/${project._id}`
              return (
                <div
                  key={project._id}
                  className={cn(
                    "group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm cursor-pointer",
                    isActive
                      ? "bg-background text-foreground font-medium"
                      : "text-muted-foreground hover:bg-background hover:text-foreground"
                  )}
                >
                  <Link
                    href={`/projects/${project._id}`}
                    className="flex items-center gap-2 flex-1 min-w-0"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${colorForId(project._id)}`} />
                    <span className="truncate">{project.name}</span>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 p-0.5 rounded hover:bg-muted"
                        aria-label="Project options"
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setEditingProject(project)
                          setDialogOpen(true)
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setDeletingProject(project)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )
            })
          )}
        </nav>

        <div className="px-2 pt-2 mt-1 border-t">
          <button
            onClick={() => {
              setEditingProject(undefined)
              setDialogOpen(true)
            }}
            className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-background hover:text-foreground transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> New project
          </button>
        </div>
      </aside>

      <ProjectDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingProject(undefined)
        }}
        project={editingProject}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deletingProject}
        onOpenChange={(open) => !open && setDeletingProject(undefined)}
        title="Delete project?"
        description={`This will permanently delete "${deletingProject?.name}" and all its resources, categories, and files. This can't be undone.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </>
  )
}
