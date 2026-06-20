"use client"

import { useState } from "react"
import { Plus, FolderKanban } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProjectCard } from "@/components/projects/ProjectCard"
import { ProjectDialog } from "@/components/projects/ProjectDialog"
import { ConfirmDialog } from "@/components/dialogs/ConfirmDialog"
import { ProjectCardSkeleton } from "@/components/skeletons/Skeletons"
import {
  useProjects,
  useCreateProject,
  useUpdateProject,
  useDeleteProject,
} from "@/hooks/useProjects"
import { toast } from "@/hooks/useToast"
import type { Project } from "@/lib/api/projects"
import type { CreateProjectInput } from "@/lib/validators"

export default function ProjectsPage() {
  const { data: projects, isLoading } = useProjects()
  const createMutation = useCreateProject()
  const updateMutation = useUpdateProject()
  const deleteMutation = useDeleteProject()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>()
  const [deletingProject, setDeletingProject] = useState<Project | undefined>()

  function openCreate() {
    setEditingProject(undefined)
    setDialogOpen(true)
  }

  function openEdit(project: Project) {
    setEditingProject(project)
    setDialogOpen(true)
  }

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
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Organize resources by project — everything stays isolated.
            </p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> New project
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProjectCardSkeleton key={i} />
            ))}
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={() => openEdit(project)}
                onDelete={() => setDeletingProject(project)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <FolderKanban className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-medium mb-1">No projects yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first project to start collecting resources.
            </p>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> New project
            </Button>
          </div>
        )}
      </div>

      <ProjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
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
    </div>
  )
}
