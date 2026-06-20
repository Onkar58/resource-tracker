"use client"

import { use, useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CategoryPanel } from "@/components/categories/CategoryPanel"
import { ResourceGrid } from "@/components/resources/ResourceGrid"
import { SearchBar } from "@/components/search/SearchBar"
import {
  ResourceDialog,
  type ResourceSubmitPayload,
} from "@/components/resources/ResourceDialog"
import { ConfirmDialog } from "@/components/dialogs/ConfirmDialog"
import { useProject } from "@/hooks/useProjects"
import {
  useResources,
  useSearchResources,
  useCreateResource,
  useUploadResource,
  useUpdateResource,
  useDeleteResource,
} from "@/hooks/useResources"
import { toast } from "@/hooks/useToast"
import type { Resource } from "@/lib/api/resources"
import type { CreateResourceInput } from "@/lib/validators"

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: projectId } = use(params)

  const { data: project, isLoading: projectLoading } = useProject(projectId)

  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const isSearchActive = searchQuery.length > 0

  const { data: resourcesData, isLoading: resourcesLoading } = useResources(
    projectId,
    { categoryId: activeCategory ?? undefined },
  )
  const { data: searchData, isLoading: searchLoading } = useSearchResources(
    projectId,
    searchQuery,
    isSearchActive
  )

  const createMutation = useCreateResource(projectId)
  const uploadMutation = useUploadResource(projectId)
  const updateMutation = useUpdateResource(projectId)
  const deleteMutation = useDeleteResource(projectId)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingResource, setEditingResource] = useState<Resource | undefined>()
  const [deletingResource, setDeletingResource] = useState<Resource | undefined>()
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)

  const allResources = resourcesData?.resources ?? []
  const searchResources = searchData?.resources ?? []
  const displayedResources = isSearchActive ? searchResources : allResources

  const isLoading = isSearchActive ? searchLoading : resourcesLoading

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const r of resourcesData?.resources ?? []) {
      for (const c of r.categoryIds) {
        const id = typeof c === "object" ? c._id : c
        counts[id] = (counts[id] ?? 0) + 1
      }
    }
    return counts
  }, [resourcesData])

  function openCreate() {
    setEditingResource(undefined)
    setDialogOpen(true)
  }

  function openEdit(resource: Resource) {
    setEditingResource(resource)
    setDialogOpen(true)
  }

  async function handleSubmit({ values, categoryIds, tags, file }: ResourceSubmitPayload) {
    try {
      if (editingResource) {
        await updateMutation.mutateAsync({
          id: editingResource._id,
          input: {
            title: values.title,
            description: values.description,
            content: values.type === "NOTE" ? values.content : undefined,
            categoryIds,
            tags,
          },
        })
        toast({ title: "Resource updated" })
      } else if (["FILE", "IMAGE", "VIDEO"].includes(values.type)) {
        if (!file) return
        const formData = new FormData()
        formData.append("projectId", projectId)
        formData.append("title", values.title || file.name)
        formData.append("description", values.description)
        formData.append("type", values.type)
        formData.append("file", file)
        formData.append("categoryIds", JSON.stringify(categoryIds))
        formData.append("tags", JSON.stringify(tags))

        setUploadProgress(0)
        await uploadMutation.mutateAsync({
          formData,
          onProgress: setUploadProgress,
        })
        setUploadProgress(null)
        toast({ title: "File uploaded" })
      } else {
        const input: CreateResourceInput = {
          projectId,
          title: values.title,
          description: values.description,
          type: values.type as CreateResourceInput["type"],
          categoryIds,
          tags,
          ...(values.type === "LINK" ? { sourceUrl: values.sourceUrl } : {}),
          ...(values.type === "NOTE" ? { content: values.content } : {}),
        }
        await createMutation.mutateAsync(input)
        toast({ title: values.type === "LINK" ? "Link saved" : "Note saved" })
      }
      setDialogOpen(false)
      setEditingResource(undefined)
    } catch (err) {
      setUploadProgress(null)
      toast({
        title: "Something went wrong",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      })
    }
  }

  async function handleDelete() {
    if (!deletingResource) return
    try {
      await deleteMutation.mutateAsync(deletingResource._id)
      toast({ title: "Resource deleted" })
      setDeletingResource(undefined)
    } catch (err) {
      toast({
        title: "Couldn't delete resource",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      })
    }
  }

  const isMutating =
    createMutation.isPending || uploadMutation.isPending || updateMutation.isPending

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="border-b px-6 pt-5 pb-3 shrink-0">
          {projectLoading ? (
            <div className="h-6 w-48 rounded-md bg-muted animate-pulse mb-3" />
          ) : (
            <h1 className="text-lg font-semibold mb-3">{project?.name}</h1>
          )}
          <div className="flex items-center gap-3">
            <SearchBar onSearch={setSearchQuery} isLoading={searchLoading} />
            <Button onClick={openCreate} size="sm">
              <Plus className="h-4 w-4" /> Add resource
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <CategoryPanel
            projectId={projectId}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            totalCount={allResources.length}
            countsByCategory={countsByCategory}
          />

          <div className="flex-1 overflow-y-auto p-5">
            <ResourceGrid
              resources={displayedResources}
              isLoading={isLoading}
              hasAnyResources={allResources.length > 0}
              isFiltered={isSearchActive || !!activeCategory}
              onEdit={openEdit}
              onDelete={setDeletingResource}
              onAddResource={openCreate}
            />
          </div>
        </div>
      </div>

      <ResourceDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingResource(undefined)
            setUploadProgress(null)
          }
        }}
        projectId={projectId}
        resource={editingResource}
        onSubmit={handleSubmit}
        isLoading={isMutating}
        uploadProgress={uploadProgress}
      />

      <ConfirmDialog
        open={!!deletingResource}
        onOpenChange={(open) => !open && setDeletingResource(undefined)}
        title="Delete resource?"
        description={`"${deletingResource?.title}" will be permanently deleted${deletingResource?.file ? ", including its file in storage" : ""}.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
