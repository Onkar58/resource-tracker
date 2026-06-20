import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Resource from "@/models/Resource";
import { getPresignedUrl } from "@/lib/s3";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

// GET /api/resources/:id/download
// Returns a short-lived pre-signed S3 URL for downloading the file
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid resource ID", 400);

    await connectDB();

    const resource = await Resource.findById(id).lean();
    if (!resource) return errorResponse("Resource not found", 404);
    if (!resource.file?.storageKey)
      return errorResponse("This resource has no file attached", 400);

    const url = await getPresignedUrl(resource.file.storageKey, 3600);

    return successResponse({
      url,
      fileName: resource.file.fileName,
      mimeType: resource.file.mimeType,
      expiresIn: 3600,
    });
  } catch (error) {
    return handleError(error);
  }
}
