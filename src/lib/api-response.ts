import { NextResponse } from "next/server";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

export function apiSuccess<T>(data: T, message = "Operasi berhasil diselesaikan", status = 200) {
  const body: ApiSuccessResponse<T> = {
    success: true,
    data,
    message,
  };
  return NextResponse.json(body, { status });
}

export function apiError(code: string, message: string, status = 400) {
  const body: ApiErrorResponse = {
    success: false,
    error: { code, message },
  };
  return NextResponse.json(body, { status });
}
