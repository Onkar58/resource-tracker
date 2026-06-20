import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

// GET /api/projects/:id/categories
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid project ID", 400);

    await connectDB();
    const categories = await Category.find({ projectId: id })
      .sort({ name: 1 })
      .lean();

    return successResponse(categories);
  } catch (error) {
    return handleError(error);
  }
}
