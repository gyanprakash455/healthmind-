import { Logger } from "@/lib/logger";
import { WAF } from "./waf";

/**
 * Abuse Detection System
 * Tracks failed logins, API spikes, and enforces account lockout + IP throttling escalation.
 */

interface LoginTracker {
  failures: number;
  lastFailure: number;
  locked: boolean;
  lockUntil: number;
}

interface APITracker {
  requestCount: number;
  windowStart: number;
  escalationLevel: number;
}

const loginTrackers = new Map<string, LoginTracker>();
const apiTrackers = new Map<string, APITracker>();

const LOGIN_LOCKOUT_THRESHOLD = 5;
const LOGIN_LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 min
const LOGIN_WINDOW_MS = 10 * 60 * 1000; // 10 min window

const API_SPIKE_THRESHOLD = 200; // requests per minute
const API_SPIKE_WINDOW_MS = 60 * 1000;

export class AbuseDetection {
  /**
   * Track a failed login attempt. Returns true if account is now locked.
   */
  static recordFailedLogin(identifier: string, ip: string): { locked: boolean; attemptsRemaining: number } {
    const now = Date.now();
    let tracker = loginTrackers.get(identifier) || { failures: 0, lastFailure: 0, locked: false, lockUntil: 0 };

    // Check if lock has expired
    if (tracker.locked && now > tracker.lockUntil) {
      tracker = { failures: 0, lastFailure: 0, locked: false, lockUntil: 0 };
    }

    if (tracker.locked) {
      const remainingSec = Math.ceil((tracker.lockUntil - now) / 1000);
      Logger.warn(`[AbuseDetection] Login blocked for ${identifier} — locked for ${remainingSec}s more`, { ip });
      return { locked: true, attemptsRemaining: 0 };
    }

    // Reset window if stale
    if (now - tracker.lastFailure > LOGIN_WINDOW_MS) {
      tracker.failures = 0;
    }

    tracker.failures++;
    tracker.lastFailure = now;

    if (tracker.failures >= LOGIN_LOCKOUT_THRESHOLD) {
      tracker.locked = true;
      tracker.lockUntil = now + LOGIN_LOCKOUT_DURATION_MS;
      loginTrackers.set(identifier, tracker);

      Logger.error(`[AbuseDetection] Account locked: ${identifier} after ${tracker.failures} failed attempts`, null, { ip });

      // Escalate: temp-ban the IP if repeated lockouts
      WAF.tempBan(ip, `Repeated failed logins for ${identifier}`);

      return { locked: true, attemptsRemaining: 0 };
    }

    loginTrackers.set(identifier, tracker);
    return { locked: false, attemptsRemaining: LOGIN_LOCKOUT_THRESHOLD - tracker.failures };
  }

  /**
   * Record a successful login (resets the failure counter).
   */
  static recordSuccessfulLogin(identifier: string): void {
    loginTrackers.delete(identifier);
  }

  /**
   * Check if an account is currently locked.
   */
  static isAccountLocked(identifier: string): boolean {
    const tracker = loginTrackers.get(identifier);
    if (!tracker) return false;
    if (tracker.locked && Date.now() < tracker.lockUntil) return true;
    if (tracker.locked && Date.now() >= tracker.lockUntil) {
      loginTrackers.delete(identifier);
      return false;
    }
    return false;
  }

  /**
   * Track API usage spikes per IP. Returns throttle level.
   */
  static trackAPIUsage(ip: string): { throttled: boolean; escalationLevel: number } {
    const now = Date.now();
    let tracker = apiTrackers.get(ip) || { requestCount: 0, windowStart: now, escalationLevel: 0 };

    // Reset window
    if (now - tracker.windowStart > API_SPIKE_WINDOW_MS) {
      // If the previous window was spiked, increase escalation
      if (tracker.requestCount > API_SPIKE_THRESHOLD) {
        tracker.escalationLevel = Math.min(tracker.escalationLevel + 1, 5);
      } else if (tracker.escalationLevel > 0) {
        tracker.escalationLevel = Math.max(0, tracker.escalationLevel - 1);
      }
      tracker.requestCount = 0;
      tracker.windowStart = now;
    }

    tracker.requestCount++;
    apiTrackers.set(ip, tracker);

    // Effective threshold decreases with escalation
    const effectiveThreshold = Math.max(20, API_SPIKE_THRESHOLD - tracker.escalationLevel * 40);

    if (tracker.requestCount > effectiveThreshold) {
      Logger.warn(`[AbuseDetection] API spike from ${ip} — level ${tracker.escalationLevel}`, {
        requestCount: String(tracker.requestCount),
        threshold: String(effectiveThreshold),
      });

      if (tracker.escalationLevel >= 3) {
        WAF.tempBan(ip, `Sustained API abuse (level ${tracker.escalationLevel})`);
      }

      return { throttled: true, escalationLevel: tracker.escalationLevel };
    }

    return { throttled: false, escalationLevel: tracker.escalationLevel };
  }
}
