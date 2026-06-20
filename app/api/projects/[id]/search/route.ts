import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Resource from "@/models/Resource";
import Category from "@/models/Category";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

// GET /api/projects/:id/search?q=&categoryId=&type=&page=&limit=
export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid project ID", 400);

    await connectDB();

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const categoryId = searchParams.get("categoryId");
    const type = searchParams.get("type");
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(100, parseInt(searchParams.get("limit") ?? "20", 10));

    if (!q) return errorResponse("Query parameter q is required", 400);

    // Try MongoDB text search first
    const textFilter: Record<string, unknown> = {
      projectId: new mongoose.Types.ObjectId(id),
      $text: { $search: q },
    };

    if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) {
      textFilter.categoryIds = new mongoose.Types.ObjectId(categoryId);
    }
    if (type) textFilter.type = type;

    let resources = await Resource.find(textFilter, {
      score: { $meta: "textScore" },
    })
      .sort({ score: { $meta: "textScore" } })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("categoryIds", "name")
      .lean();

    // Fallback to regex search if text index returns nothing
    // (handles partial-word matches and new collections without text index)
    if (resources.length === 0) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

      // Also match by category name
      const matchingCategories = await Category.find({
        projectId: id,
        name: regex,
      })
        .select("_id")
        .lean();
      const catIds = matchingCategories.map((c) => c._id);

      const regexFilter: Record<string, unknown> = {
        projectId: new mongoose.Types.ObjectId(id),
        $or: [
          { title: regex },
          { description: regex },
          { content: regex },
          { tags: regex },
          ...(catIds.length ? [{ categoryIds: { $in: catIds } }] : []),
        ],
      };

      if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) {
        regexFilter.categoryIds = new mongoose.Types.ObjectId(categoryId);
      }
      if (type) regexFilter.type = type;

      resources = await Resource.find(regexFilter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("categoryIds", "name")
        .lean();
    }

    return successResponse({ resources, query: q, page, limit });
  } catch (error) {
    return handleError(error);
  }
}
