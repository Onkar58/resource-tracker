import { z } from "zod";

// ─── Projects ─────────────────────────────────────────────────────────────────

export const CreateProjectSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters")
    .trim(),
  description: z
    .string()
    .max(500, "Description cannot exceed 500 characters")
    .trim()
    .default(""),
});

export const UpdateProjectSchema = CreateProjectSchema.partial();

// Input types (pre-default) power forms via zodResolver, since react-hook-form
// requires the resolver's input and output shapes to match the form values type.
export type CreateProjectInput = z.input<typeof CreateProjectSchema>;
export type UpdateProjectInput = z.input<typeof UpdateProjectSchema>;
// Output type (post-default) is what API route handlers receive after .parse().
export type CreateProjectOutput = z.output<typeof CreateProjectSchema>;

// ─── Categories ───────────────────────────────────────────────────────────────

export const CreateCategorySchema = z.object({
  projectId: z.string().min(1, "projectId is required"),
  name: z
    .string()
    .min(1, "Name is required")
    .max(80, "Name cannot exceed 80 characters")
    .trim(),
});

export const UpdateCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(80, "Name cannot exceed 80 characters")
    .trim(),
});

export type CreateCategoryInput = z.input<typeof CreateCategorySchema>;
export type UpdateCategoryInput = z.input<typeof UpdateCategorySchema>;

// ─── Resources ────────────────────────────────────────────────────────────────

const ResourceTypeEnum = z.enum(["LINK", "NOTE", "FILE", "IMAGE", "VIDEO"]);

export const CreateResourceSchema = z
  .object({
    projectId: z.string().min(1, "projectId is required"),
    title: z
      .string()
      .min(1, "Title is required")
      .max(200, "Title cannot exceed 200 characters")
      .trim(),
    description: z
      .string()
      .max(1000, "Description cannot exceed 1000 characters")
      .trim()
      .default(""),
    type: ResourceTypeEnum,
    sourceUrl: z.string().url("Must be a valid URL").optional(),
    content: z.string().optional(),
    categoryIds: z.array(z.string()).default([]),
    tags: z
      .array(z.string().trim().toLowerCase().max(50))
      .default([]),
  })
  .superRefine((val, ctx) => {
    if (val.type === "LINK" && !val.sourceUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "sourceUrl is required for LINK resources",
        path: ["sourceUrl"],
      });
    }
    if (val.type === "NOTE" && !val.content) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "content is required for NOTE resources",
        path: ["content"],
      });
    }
  });

export const UpdateResourceSchema = z.object({
  title: z
    .string()
    .min(1)
    .max(200)
    .trim()
    .optional(),
  description: z
    .string()
    .max(1000)
    .trim()
    .optional(),
  content: z.string().optional(),
  categoryIds: z.array(z.string()).optional(),
  tags: z.array(z.string().trim().toLowerCase().max(50)).optional(),
});

export type CreateResourceInput = z.input<typeof CreateResourceSchema>;
export type UpdateResourceInput = z.input<typeof UpdateResourceSchema>;
export type CreateResourceOutput = z.output<typeof CreateResourceSchema>;

// ─── Search ───────────────────────────────────────────────────────────────────

export const SearchQuerySchema = z.object({
  q: z.string().min(1).max(200).trim(),
  categoryId: z.string().optional(),
  type: ResourceTypeEnum.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type SearchQuery = z.infer<typeof SearchQuerySchema>;
