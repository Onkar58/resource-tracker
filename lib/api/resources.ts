import api from "./client";
import type { CreateResourceInput, UpdateResourceInput } from "@/lib/validators";

export interface Resource {
  _id: string;
  projectId: string;
  title: string;
  description: string;
  type: "LINK" | "NOTE" | "FILE" | "IMAGE" | "VIDEO";
  sourceUrl?: string;
  content?: string;
  file?: {
    storageKey: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  };
  categoryIds: Array<{ _id: string; name: string } | string>;
  tags: string[];
  metadata: {
    image?: string;
    pageTitle?: string;
    pageDescription?: string;
  };
  downloadUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourcesPage {
  resources: Resource[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const resourcesApi = {
  listByProject: async (
    projectId: string,
    params?: { categoryId?: string; type?: string; page?: number; limit?: number }
  ): Promise<ResourcesPage> => {
    const res = await api.get(`/projects/${projectId}/resources`, { params });
    return res.data.data;
  },

  get: async (id: string): Promise<Resource> => {
    const res = await api.get(`/resources/${id}`);
    return res.data.data;
  },

  // For LINK and NOTE (JSON body)
  create: async (input: CreateResourceInput): Promise<Resource> => {
    const res = await api.post("/resources", input);
    return res.data.data;
  },

  // For FILE, IMAGE, VIDEO (multipart)
  upload: async (
    formData: FormData,
    onProgress?: (percent: number) => void
  ): Promise<Resource> => {
    const res = await api.post("/resources", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      },
    });
    return res.data.data;
  },

  update: async (id: string, input: UpdateResourceInput): Promise<Resource> => {
    const res = await api.patch(`/resources/${id}`, input);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/resources/${id}`);
  },

  search: async (
    projectId: string,
    params: { q: string; categoryId?: string; type?: string; page?: number }
  ): Promise<{ resources: Resource[]; query: string }> => {
    const res = await api.get(`/projects/${projectId}/search`, { params });
    return res.data.data;
  },

  getDownloadUrl: async (id: string): Promise<{ url: string; fileName: string }> => {
    const res = await api.get(`/resources/${id}/download`);
    return res.data.data;
  },
};
