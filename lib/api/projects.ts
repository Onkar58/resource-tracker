import api from "./client";
import type { CreateProjectInput, UpdateProjectInput } from "@/lib/validators";

export interface Project {
  _id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export const projectsApi = {
  list: async (): Promise<Project[]> => {
    const res = await api.get("/projects");
    return res.data.data;
  },

  get: async (id: string): Promise<Project> => {
    const res = await api.get(`/projects/${id}`);
    return res.data.data;
  },

  create: async (input: CreateProjectInput): Promise<Project> => {
    const res = await api.post("/projects", input);
    return res.data.data;
  },

  update: async (id: string, input: UpdateProjectInput): Promise<Project> => {
    const res = await api.patch(`/projects/${id}`, input);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },
};
