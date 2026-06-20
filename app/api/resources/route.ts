import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Resource from "@/models/Resource";
import Project from "@/models/Project";
import { fetchUrlMetadata } from "@/lib/metadata";
import { generateStorageKey, uploadToS3 } from "@/lib/s3";
import { CreateResourceSchema } from "@/lib/validators";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

// POST /api/resources
// Handles both JSON (link/note) and multipart/form-data (file/image/video)
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const contentType = req.headers.get("content-type") ?? "";
    let input: Record<string, unknown>;
    let fileBuffer: Buffer | null = null;
    let fileName = "";
    let fileSize = 0;
    let mimeType = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;

      if (!file) return errorResponse("No file provided", 400);

      fileBuffer = Buffer.from(await file.arrayBuffer());
      fileName = file.name;
      fileSize = file.size;
      mimeType = file.type;

      input = {
        projectId: formData.get("projectId"),
        title: formData.get("title") ?? file.name,
        description: formData.get("description") ?? "",
        type: formData.get("type"),
        categoryIds: JSON.parse((formData.get("categoryIds") as string) ?? "[]"),
        tags: JSON.parse((formData.get("tags") as string) ?? "[]"),
      };
    } else {
      input = await req.json();
    }

    const validated = CreateResourceSchema.parse(input);

    // Verify project exists
    const project = await Project.findById(validated.projectId).lean();
    if (!project) return errorResponse("Project not found", 404);

    // Convert categoryIds strings → ObjectIds
    const categoryObjectIds = validated.categoryIds
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    const resourceData: Record<string, unknown> = {
      projectId: validated.projectId,
      title: validated.title,
      description: validated.description,
      type: validated.type,
      categoryIds: categoryObjectIds,
      tags: validated.tags,
      metadata: {},
    };

    if (validated.sourceUrl) resourceData.sourceUrl = validated.sourceUrl;
    if (validated.content) resourceData.content = validated.content;

    // Fetch URL metadata for LINK resources
    if (validated.type === "LINK" && validated.sourceUrl) {
      const meta = await fetchUrlMetadata(validated.sourceUrl);
      resourceData.metadata = {
        pageTitle: meta.title,
        pageDescription: meta.description,
        image: meta.image,
      };
      // Use fetched title as fallback if user didn't provide one
      if (!validated.title && meta.title) {
        resourceData.title = meta.title;
      }
    }

    // Upload file to S3 for FILE/IMAGE/VIDEO
    if (fileBuffer && ["FILE", "IMAGE", "VIDEO"].includes(validated.type)) {
      const storageKey = generateStorageKey(
        validated.projectId,
        fileName
      );
      await uploadToS3(storageKey, fileBuffer, mimeType);
      resourceData.file = { storageKey, fileName, fileSize, mimeType };
    }

    const resource = await Resource.create(resourceData);
    const populated = await resource.populate("categoryIds", "name");

    return successResponse(populated, 201);
  } catch (error) {
    return handleError(error);
  }
}
