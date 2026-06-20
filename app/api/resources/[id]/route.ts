import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Resource from "@/models/Resource";
import { deleteFromS3, getPresignedUrl } from "@/lib/s3";
import { UpdateResourceSchema } from "@/lib/validators";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

// GET /api/resources/:id
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid resource ID", 400);

    await connectDB();

    const resource = await Resource.findById(id)
      .populate("categoryIds", "name")
      .lean();

    if (!resource) return errorResponse("Resource not found", 404);

    // Attach a pre-signed download URL for file resources
    let downloadUrl: string | null = null;
    if (resource.file?.storageKey) {
      try {
        downloadUrl = await getPresignedUrl(resource.file.storageKey, 3600);
      } catch {
        // Non-fatal — S3 not configured yet
      }
    }

    return successResponse({ ...resource, downloadUrl });
  } catch (error) {
    return handleError(error);
  }
}

// PATCH /api/resources/:id
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid resource ID", 400);

    await connectDB();
    const body = await req.json();
    const input = UpdateResourceSchema.parse(body);

    // Convert categoryIds if provided
    const update: Record<string, unknown> = { ...input };
    if (input.categoryIds) {
      update.categoryIds = input.categoryIds
        .filter((cid) => mongoose.Types.ObjectId.isValid(cid))
        .map((cid) => new mongoose.Types.ObjectId(cid));
    }

    const resource = await Resource.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    })
      .populate("categoryIds", "name")
      .lean();

    if (!resource) return errorResponse("Resource not found", 404);
    return successResponse(resource);
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/resources/:id
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid resource ID", 400);

    await connectDB();

    const resource = await Resource.findById(id);
    if (!resource) return errorResponse("Resource not found", 404);

    // Delete from S3 if applicable
    if (resource.file?.storageKey) {
      await deleteFromS3(resource.file.storageKey).catch(() => {});
    }

    await resource.deleteOne();
    return successResponse({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
