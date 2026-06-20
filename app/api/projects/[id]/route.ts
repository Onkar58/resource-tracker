import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Project from "@/models/Project";
import Category from "@/models/Category";
import Resource from "@/models/Resource";
import { deleteFromS3 } from "@/lib/s3";
import { UpdateProjectSchema } from "@/lib/validators";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

function isValidId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET /api/projects/:id
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!isValidId(id)) return errorResponse("Invalid project ID", 400);

    await connectDB();
    const project = await Project.findById(id).lean();
    if (!project) return errorResponse("Project not found", 404);

    return successResponse(project);
  } catch (error) {
    return handleError(error);
  }
}

// PATCH /api/projects/:id
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!isValidId(id)) return errorResponse("Invalid project ID", 400);

    await connectDB();
    const body = await req.json();
    const input = UpdateProjectSchema.parse(body);

    const project = await Project.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    }).lean();

    if (!project) return errorResponse("Project not found", 404);
    return successResponse(project);
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/projects/:id
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!isValidId(id)) return errorResponse("Invalid project ID", 400);

    await connectDB();

    const project = await Project.findById(id);
    if (!project) return errorResponse("Project not found", 404);

    // Collect S3 keys from all file/image/video resources in this project
    const fileResources = await Resource.find({
      projectId: id,
      "file.storageKey": { $exists: true },
    }).lean();

    // Delete S3 files in parallel (best effort)
    if (fileResources.length > 0) {
      await Promise.allSettled(
        fileResources
          .filter((r) => r.file?.storageKey)
          .map((r) => deleteFromS3(r.file!.storageKey))
      );
    }

    // Cascade delete
    await Promise.all([
      Project.findByIdAndDelete(id),
      Category.deleteMany({ projectId: id }),
      Resource.deleteMany({ projectId: id }),
    ]);

    return successResponse({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
