import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Resource from "@/models/Resource";
import { UpdateCategorySchema } from "@/lib/validators";
import { successResponse, errorResponse, handleError } from "@/lib/api-response";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/categories/:id
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid category ID", 400);

    await connectDB();
    const body = await req.json();
    const input = UpdateCategorySchema.parse(body);

    const category = await Category.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    }).lean();

    if (!category) return errorResponse("Category not found", 404);
    return successResponse(category);
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/categories/:id
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return errorResponse("Invalid category ID", 400);

    await connectDB();

    const category = await Category.findByIdAndDelete(id);
    if (!category) return errorResponse("Category not found", 404);

    // Remove this category from all resources that reference it
    await Resource.updateMany(
      { categoryIds: new mongoose.Types.ObjectId(id) },
      { $pull: { categoryIds: new mongoose.Types.ObjectId(id) } }
    );

    return successResponse({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
