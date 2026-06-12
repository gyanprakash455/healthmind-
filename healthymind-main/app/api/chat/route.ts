import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, withApiGuard } from "@/lib/api-guard";
import { getCurrentUser } from "@/lib/auth/session";
import { ChatService } from "@/lib/services/chat";
import { handleError } from "@/lib/core/errors";

export const dynamic = "force-dynamic";

const chatSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().min(1),
  })).min(1),
  language: z.enum(["en", "hi"]).optional().default("en"),
});

export async function POST(request: Request) {
  const correlationId = request.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
  try {
    const guarded = await withApiGuard({
      request,
      schema: chatSchema,
      rateLimit: { keyPrefix: "chat" },
    });
    if (!guarded.ok) return guarded.response;

    if (!guarded.data) {
      return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
    }

    // Get user — fall back to a guest ID in demo/dev mode so chat always works
    let userId = "guest";
    try {
      const user = await getCurrentUser();
      if (user?.id) userId = user.id;
    } catch {
      // Demo mode — proceed as guest
    }

    const { messages, language } = guarded.data;
    const result = await ChatService.processMessage(userId, messages as any, language, correlationId);
    return NextResponse.json(result);
  } catch (error) {
    const errorResponse = handleError(error, correlationId);
    return NextResponse.json({ ok: false, error: errorResponse.message }, { status: errorResponse.statusCode });
  }
}
