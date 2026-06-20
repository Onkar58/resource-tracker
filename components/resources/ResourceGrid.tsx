"use client"

import { Inbox, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ResourceCard } from "./ResourceCard"
import { ResourceCardSkeleton } from "@/components/skeletons/Skeletons"
import type { Resource } from "@/lib/api/resources"

interface ResourceGridProps {
  resources: Resource[]
  isLoading: boolean
  hasAnyResources: boolean
  isFiltered: boolean
  onEdit: (resource: Resource) => void
  onDelete: (resource: Resource) => void
  onAddResource: () => void
}

export function ResourceGrid({
  resources,
  isLoading,
  hasAnyResources,
  isFiltered,
  onEdit,
  onDelete,
  onAddResource,
}: ResourceGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <ResourceCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (resources.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
          <Inbox className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="font-medium mb-1">
          {isFiltered || !hasAnyResources
            ? "No resources match"
            : "No resources yet"}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {isFiltered
            ? "Try a different search or category."
            : "Add your first resource to get started."}
        </p>
        {!isFiltered && (
          <Button onClick={onAddResource}>
            <Plus className="h-4 w-4" /> Add resource
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {resources.map((resource) => (
        <ResourceCard
          key={resource._id}
          resource={resource}
          onEdit={() => onEdit(resource)}
          onDelete={() => onDelete(resource)}
        />
      ))}
    </div>
  )
}
