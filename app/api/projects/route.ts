import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Project from "@/models/Project";
import { CreateProjectSchema } from "@/lib/validators";
import { successResponse, handleError } from "@/lib/api-response";

// GET /api/projects
export async function GET() {
  try {
    await connectDB();
    const projects = await Project.find({}).sort({ createdAt: -1 }).lean();
    return successResponse(projects);
  } catch (error) {
    return handleError(error);
  }
}

// POST /api/projects
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const input = CreateProjectSchema.parse(body);
    const project = await Project.create(input);
    return successResponse(project, 201);
  } catch (error) {
    return handleError(error);
  }
}
