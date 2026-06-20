import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { categoriesApi } from "@/lib/api/categories";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/validators";

export const categoryKeys = {
  byProject: (projectId: string) => ["categories", projectId] as const,
};

export function useCategories(projectId: string) {
  return useQuery({
    queryKey: categoryKeys.byProject(projectId),
    queryFn: () => categoriesApi.listByProject(projectId),
    enabled: !!projectId,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCategoryInput) => categoriesApi.create(input),
    onSuccess: (data) =>
      qc.invalidateQueries({ queryKey: categoryKeys.byProject(data.projectId) }),
  });
}

export function useUpdateCategory(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCategoryInput }) =>
      categoriesApi.update(id, input),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: categoryKeys.byProject(projectId) }),
  });
}

export function useDeleteCategory(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoriesApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: categoryKeys.byProject(projectId) });
    },
  });
}
