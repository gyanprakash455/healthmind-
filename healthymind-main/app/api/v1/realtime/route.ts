import { NextRequest } from "next/server";
import { Logger } from "@/lib/logger";

/**
 * Server-Sent Events (SSE) endpoint for real-time dashboard updates.
 * Clients connect via EventSource and receive live updates.
 */

// In-memory connection registry (per-process; for multi-process, use Redis pub/sub)
const connections = new Map<string, Set<ReadableStreamDefaultController>>();

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId");
  const tenantId = req.nextUrl.searchParams.get("tenantId");

  if (!userId || !tenantId) {
    return new Response("Missing userId or tenantId", { status: 400 });
  }

  const channelKey = `${tenantId}:${userId}`;

  const stream = new ReadableStream({
    start(controller) {
      const channelSet = connections.get(channelKey) || new Set<ReadableStreamDefaultController>();
      channelSet.add(controller);
      connections.set(channelKey, channelSet);

      Logger.info(`[SSE] Client connected: ${channelKey} (Active: ${channelSet.size})`);

      // Send initial heartbeat
      const encoder = new TextEncoder();
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "connected", timestamp: Date.now() })}\n\n`));

      // Keep-alive heartbeat every 15 seconds to prevent proxy timeouts
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: heartbeat\n\n`));
        } catch (e) {
          clearInterval(heartbeat);
          channelSet.delete(controller);
          if (channelSet.size === 0) connections.delete(channelKey);
        }
      }, 15000);

      // Store interval on the controller or in a weakmap if needed, 
      // but closure in cancel is cleaner.
      (controller as any)._heartbeat = heartbeat;
    },
    cancel(controller) {
      const channelSet = connections.get(channelKey);
      if (channelSet) {
        channelSet.delete(controller as any);
        if (channelSet.size === 0) connections.delete(channelKey);
      }
      
      const hb = (controller as any)?._heartbeat;
      if (hb) clearInterval(hb);
      
      Logger.info(`[SSE] Client disconnected: ${channelKey}`);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

/**
 * Broadcast an event to all clients listening on a channel.
 * Call this from any server-side code to push real-time updates.
 */
export function broadcastSSE(tenantId: string, userId: string, event: { type: string; data: any }) {
  const channelKey = `${tenantId}:${userId}`;
  const controllers = connections.get(channelKey);

  if (!controllers || controllers.size === 0) return;

  const message = new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);

  for (const controller of controllers) {
    try {
      controller.enqueue(message);
    } catch {
      controllers.delete(controller);
    }
  }
}

/**
 * Broadcast to all users in a tenant (e.g., for dashboard-wide alerts).
 */
export function broadcastToTenant(tenantId: string, event: { type: string; data: any }) {
  for (const [key, controllers] of connections) {
    if (key.startsWith(`${tenantId}:`)) {
      const message = new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);
      for (const controller of controllers) {
        try {
          controller.enqueue(message);
        } catch {
          controllers.delete(controller);
        }
      }
    }
  }
}
