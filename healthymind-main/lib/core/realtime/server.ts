import { Logger } from "../obs/logger";

/**
 * RealTime Server Interface
 * Provides channels for alert broadcasting.
 */
export class RealTimeServer {
  private static connections = new Map<string, Set<string>>(); // userId -> Set of socketIds

  public static connect(userId: string, socketId: string) {
    if (!this.connections.has(userId)) {
      this.connections.set(userId, new Set());
    }
    this.connections.get(userId)!.add(socketId);
    Logger.info(`[RealTime] User ${userId} connected (${socketId})`);
  }

  public static disconnect(userId: string, socketId: string) {
    this.connections.get(userId)?.delete(socketId);
    if (this.connections.get(userId)?.size === 0) {
      this.connections.delete(userId);
    }
    Logger.info(`[RealTime] User ${userId} disconnected (${socketId})`);
  }

  public static broadcastToUser(userId: string, event: string, data: any) {
    const sockets = this.connections.get(userId);
    if (sockets && sockets.size > 0) {
      Logger.info(`[RealTime] Broadcasting to ${sockets.size} sockets for user ${userId}: ${event}`);
      // In production: io.to(userId).emit(event, data);
    } else {
      Logger.info(`[RealTime] User ${userId} not online, queuing notification`);
    }
  }

  public static broadcastToCounselors(tenantId: string, event: string, data: any) {
    Logger.info(`[RealTime] Broadcasting to counselor room ${tenantId}: ${event}`);
    // In production: io.to(`counselors_${tenantId}`).emit(event, data);
  }

  public static broadcastToTenant(tenantId: string, event: string, data: any) {
    Logger.info(`[RealTime] Broadcasting to tenant room ${tenantId}: ${event}`);
    // In production: io.to(`tenant_${tenantId}`).emit(event, data);
  }
}
