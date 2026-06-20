import mongoose, { Schema, Document, Model } from "mongoose";

export type ResourceType = "LINK" | "NOTE" | "FILE" | "IMAGE" | "VIDEO";

export interface IResourceMetadata {
  image?: string;
  pageTitle?: string;
  pageDescription?: string;
}

export interface IResourceFile {
  storageKey: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface IResource extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  type: ResourceType;
  sourceUrl?: string;
  file?: IResourceFile;
  content?: string;
  categoryIds: mongoose.Types.ObjectId[];
  tags: string[];
  metadata: IResourceMetadata;
  createdAt: Date;
  updatedAt: Date;
}

const ResourceFileSchema = new Schema<IResourceFile>(
  {
    storageKey: { type: String, required: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    mimeType: { type: String, required: true },
  },
  { _id: false }
);

const ResourceSchema = new Schema<IResource>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    type: {
      type: String,
      enum: ["LINK", "NOTE", "FILE", "IMAGE", "VIDEO"],
      required: true,
    },
    sourceUrl: {
      type: String,
      trim: true,
    },
    file: {
      type: ResourceFileSchema,
      default: undefined,
    },
    content: {
      type: String,
    },
    categoryIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 50,
      },
    ],
    metadata: {
      image: String,
      pageTitle: String,
      pageDescription: String,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for full-text search within a project
ResourceSchema.index(
  { title: "text", description: "text", content: "text", tags: "text" },
  { weights: { title: 10, tags: 5, description: 3, content: 1 } }
);

ResourceSchema.index({ projectId: 1, createdAt: -1 });
ResourceSchema.index({ projectId: 1, categoryIds: 1 });

const Resource: Model<IResource> =
  mongoose.models.Resource ?? mongoose.model<IResource>("Resource", ResourceSchema);

export default Resource;
