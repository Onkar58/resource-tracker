import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    const message = error.issues.map((e) => e.message).join(", ");
    return errorResponse(message, 422);
  }

  if (error instanceof Error) {
    const mongoErr = error as Error & { code?: number };
    if (mongoErr.code === 11000) {
      return errorResponse("A record with that name already exists.", 409);
    }
    return errorResponse(error.message, 500);
  }

  return errorResponse("An unexpected error occurred.", 500);
}
