import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

/**
 * PHASE 1.3 — Cross-Region Session Consistency
 * Ensures users maintain session state even if routed to a different region.
 */

export interface UserSession {
  userId: string;
  tenantId: string;
  role: string;
  region: string;
  lastActive: string;
}

export class GlobalSessionManager {
  private static SESSION_TTL = 3600 * 24; // 24 hours

  /**
   * Sync session across regions via Global Redis.
   */
  static async syncSession(userId: string, session: UserSession): Promise<void> {
    const key = `session:${userId}`;
    await ResilientRedis.set(key, {
      ...session,
      region: env.AWS_REGION || 'us-east-1',
      lastActive: new Date().toISOString()
    }, this.SESSION_TTL);
  }

  /**
   * Fetch session from any region.
   */
  static async getSession(userId: string): Promise<UserSession | null> {
    const key = `session:${userId}`;
    return await ResilientRedis.get<UserSession>(key, true);
  }

  /**
   * Verify session integrity across regions.
   */
  static async verifyContinuity(userId: string): Promise<boolean> {
    const session = await this.getSession(userId);
    if (!session) return false;
    
    // If the session was started in a different region, log it for observability
    if (session.region !== (env.AWS_REGION || 'us-east-1')) {
      Logger.info(`[GlobalSession] User ${userId} migrated from ${session.region} to ${env.AWS_REGION}`);
    }
    
    return true;
  }
}
