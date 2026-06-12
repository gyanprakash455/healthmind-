import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

const resources = [
  { id: "r1", title: "Managing exam pressure", category: "Exam pressure" },
  { id: "r2", title: "Grounding when anxiety spikes", category: "Anxiety" },
  { id: "r3", title: "Homesickness support guide", category: "Loneliness" }
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.toLowerCase() || "";
  const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
  const limited = checkRateLimit(`resource-search:${ip}`, 80, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ ok: false, error: "Too many search requests" }, { status: 429 });
  }

  return NextResponse.json({
    ok: true,
    resources: resources.filter((resource) => resource.title.toLowerCase().includes(q) || resource.category.toLowerCase().includes(q))
  });
}
