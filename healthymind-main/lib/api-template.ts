import { NextResponse } from "next/server";

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta: {
    timestamp: string;
    requestId?: string;
  };
}

export class ApiHelper {
  static success<T>(data: T, status: number = 200): NextResponse<ApiResponse<T>> {
    return NextResponse.json(
      {
        success: true,
        data,
        error: null,
        meta: { timestamp: new Date().toISOString() },
      },
      { status }
    );
  }

  static error(message: string, status: number = 400): NextResponse<ApiResponse<null>> {
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: message,
        meta: { timestamp: new Date().toISOString() },
      },
      { status }
    );
  }
}
