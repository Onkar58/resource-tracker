import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Project from "@/models/Project";
import { CreateCategorySchema } from "@/lib/validators";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

// POST /api/categories
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const input = CreateCategorySchema.parse(body);

    // Verify project exists
    const project = await Project.findById(input.projectId).lean();
    if (!project) return errorResponse("Project not found", 404);

    const category = await Category.create(input);
    return successResponse(category, 201);
  } catch (error) {
    return handleError(error);
  }
}
