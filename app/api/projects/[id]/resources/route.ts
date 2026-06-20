import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Resource from "@/models/Resource";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

// GET /api/projects/:id/resources
// Query params: ?categoryId=&type=&page=&limit=
export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid project ID", 400);

    await connectDB();

    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId");
    const type = searchParams.get("type");
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(100, parseInt(searchParams.get("limit") ?? "20", 10));

    const filter: Record<string, unknown> = { projectId: id };
    if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) {
      filter.categoryIds = new mongoose.Types.ObjectId(categoryId);
    }
    if (type) filter.type = type;

    const [resources, total] = await Promise.all([
      Resource.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("categoryIds", "name")
        .lean(),
      Resource.countDocuments(filter),
    ]);

    return successResponse({
      resources,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleError(error);
  }
}
