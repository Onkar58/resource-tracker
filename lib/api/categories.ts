import api from "./client";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/validators";

export interface Category {
  _id: string;
  projectId: string;
  name: string;
  createdAt: string;
}

export const categoriesApi = {
  listByProject: async (projectId: string): Promise<Category[]> => {
    const res = await api.get(`/projects/${projectId}/categories`);
    return res.data.data;
  },

  create: async (input: CreateCategoryInput): Promise<Category> => {
    const res = await api.post("/categories", input);
    return res.data.data;
  },

  update: async (id: string, input: UpdateCategoryInput): Promise<Category> => {
    const res = await api.patch(`/categories/${id}`, input);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};
