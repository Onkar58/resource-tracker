import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { resourcesApi } from "@/lib/api/resources";
import type { CreateResourceInput, UpdateResourceInput } from "@/lib/validators";

export const resourceKeys = {
  byProject: (
    projectId: string,
    filters?: { categoryId?: string; type?: string; page?: number }
  ) => ["resources", projectId, filters] as const,
  detail: (id: string) => ["resources", "detail", id] as const,
  search: (projectId: string, q: string) =>
    ["resources", "search", projectId, q] as const,
};

export function useResources(
  projectId: string,
  filters?: { categoryId?: string; type?: string; page?: number; limit?: number }
) {
  return useQuery({
    queryKey: resourceKeys.byProject(projectId, filters),
    queryFn: () => resourcesApi.listByProject(projectId, filters),
    enabled: !!projectId,
  });
}

export function useResource(id: string) {
  return useQuery({
    queryKey: resourceKeys.detail(id),
    queryFn: () => resourcesApi.get(id),
    enabled: !!id,
  });
}

export function useSearchResources(projectId: string, q: string, enabled = true) {
  return useQuery({
    queryKey: resourceKeys.search(projectId, q),
    queryFn: () => resourcesApi.search(projectId, { q }),
    enabled: enabled && !!projectId && q.length > 0,
  });
}

export function useCreateResource(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateResourceInput) => resourcesApi.create(input),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["resources", projectId] }),
  });
}

export function useUploadResource(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      formData,
      onProgress,
    }: {
      formData: FormData;
      onProgress?: (percent: number) => void;
    }) => resourcesApi.upload(formData, onProgress),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["resources", projectId] }),
  });
}

export function useUpdateResource(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateResourceInput }) =>
      resourcesApi.update(id, input),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["resources", projectId] });
      qc.invalidateQueries({ queryKey: resourceKeys.detail(id) });
    },
  });
}

export function useDeleteResource(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resourcesApi.delete(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["resources", projectId] }),
  });
}
