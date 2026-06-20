"use client"

import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ResourceTypeSelector } from "./ResourceTypeSelector"
import { FileUploader } from "./FileUploader"
import { CategoryMultiSelect } from "./CategoryMultiSelect"
import { TagInput } from "./TagInput"
import { useCategories } from "@/hooks/useCategories"
import type { Resource } from "@/lib/api/resources"

const ACCEPT_BY_TYPE: Record<string, string> = {
  FILE: ".pdf,.docx,.pptx,.doc,.ppt,.xlsx,.csv,.txt",
  IMAGE: ".png,.jpg,.jpeg,.gif,.webp",
  VIDEO: ".mp4,.mov,.webm",
}

const ResourceFormSchema = z.object({
  type: z.enum(["LINK", "NOTE", "FILE", "IMAGE", "VIDEO"]),
  title: z.string().min(1, "Title is required").max(200, "Title cannot exceed 200 characters").trim(),
  description: z.string().max(1000, "Description cannot exceed 1000 characters").trim(),
  sourceUrl: z.string().trim(),
  content: z.string(),
})

type ResourceFormValues = z.infer<typeof ResourceFormSchema>

export interface ResourceSubmitPayload {
  values: ResourceFormValues
  categoryIds: string[]
  tags: string[]
  file: File | null
}

interface ResourceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  resource?: Resource
  onSubmit: (payload: ResourceSubmitPayload) => Promise<void>
  isLoading?: boolean
  uploadProgress?: number | null
}

export function ResourceDialog({
  open,
  onOpenChange,
  projectId,
  resource,
  onSubmit,
  isLoading,
  uploadProgress,
}: ResourceDialogProps) {
  const isEdit = !!resource
  const { data: categories } = useCategories(projectId)

  const [categoryIds, setCategoryIds] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [file, setFile] = useState<File | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { errors },
  } = useForm<ResourceFormValues>({
    resolver: zodResolver(ResourceFormSchema),
    defaultValues: {
      type: "LINK",
      title: "",
      description: "",
      sourceUrl: "",
      content: "",
    },
  })

  const type = watch("type")

  useEffect(() => {
    if (!open) return

    if (resource) {
      reset({
        type: resource.type,
        title: resource.title,
        description: resource.description ?? "",
        sourceUrl: resource.sourceUrl ?? "",
        content: resource.content ?? "",
      })
      setCategoryIds(
        resource.categoryIds
          .map((c) => (typeof c === "object" ? c._id : c))
          .filter(Boolean)
      )
      setTags(resource.tags ?? [])
      setFile(null)
    } else {
      reset({
        type: "LINK",
        title: "",
        description: "",
        sourceUrl: "",
        content: "",
      })
      setCategoryIds([])
      setTags([])
      setFile(null)
    }
  }, [open, resource, reset])

  async function submit(values: ResourceFormValues) {
    await onSubmit({ values, categoryIds, tags, file })
  }

  const isFileType = ["FILE", "IMAGE", "VIDEO"].includes(type)
  const needsNewFile = isFileType && !isEdit

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit resource" : "Add resource"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <ResourceTypeSelector
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isEdit}
                />
              )}
            />
          </div>

          {type === "LINK" && (
            <div className="space-y-2">
              <Label htmlFor="sourceUrl">URL</Label>
              <Input
                id="sourceUrl"
                placeholder="https://example.com/article"
                {...register("sourceUrl")}
                disabled={isEdit}
              />
              {isEdit ? null : (
                <p className="text-[11px] text-muted-foreground">
                  Title, description, and thumbnail are fetched automatically.
                </p>
              )}
            </div>
          )}

          {needsNewFile && (
            <div className="space-y-2">
              <Label>File</Label>
              <FileUploader
                accept={ACCEPT_BY_TYPE[type]}
                file={file}
                onSelect={setFile}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">
              Title {isFileType && !isEdit ? <span className="text-muted-foreground font-normal">(optional — defaults to filename)</span> : null}
            </Label>
            <Input id="title" placeholder="Resource title" {...register("title")} />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          {type === "NOTE" ? (
            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                placeholder="Write your note…"
                rows={5}
                {...register("content")}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Brief description (optional)"
                {...register("description")}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label>Categories</Label>
            <CategoryMultiSelect
              categories={categories ?? []}
              selected={categoryIds}
              onChange={setCategoryIds}
            />
          </div>

          <div className="space-y-2">
            <Label>Tags</Label>
            <TagInput tags={tags} onChange={setTags} />
          </div>

          {uploadProgress != null && (
            <div className="space-y-1">
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-foreground transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Uploading… {uploadProgress}%
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || (needsNewFile && !file)}>
              {isLoading
                ? isFileType && !isEdit
                  ? "Uploading…"
                  : "Saving…"
                : isEdit
                ? "Save changes"
                : isFileType
                ? "Upload"
                : "Save resource"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
