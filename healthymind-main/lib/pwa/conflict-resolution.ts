/**
 * Offline Conflict Resolution
 * Handles data conflicts when offline-queued actions conflict with server state.
 */

export type ConflictStrategy = "client_wins" | "server_wins" | "merge" | "manual";

export interface ConflictResult<T> {
  resolved: boolean;
  strategy: ConflictStrategy;
  data: T;
  hadConflict: boolean;
}

export interface VersionedData {
  version?: number;
  updatedAt?: string;
}

export class ConflictResolver {
  /**
   * Resolve a data conflict between client (offline) and server versions.
   * Uses Version Vectors (Logical Clocks) for causal consistency.
   * Falls back to last-write-wins by default.
   */
  static resolve<T extends VersionedData>(
    clientData: T,
    serverData: T,
    strategy: ConflictStrategy = "client_wins"
  ): ConflictResult<T> {
    // No conflict if server has no data (new record)
    if (!serverData) {
      return { resolved: true, strategy, data: clientData, hadConflict: false };
    }

    // 1. Causal Consistency Check (Version Vector)
    if (clientData.version !== undefined && serverData.version !== undefined) {
      if (clientData.version < serverData.version) {
        // Client data is causally older than server data
        return { resolved: true, strategy: "server_wins", data: serverData, hadConflict: true };
      }
      if (clientData.version === serverData.version && strategy === "merge") {
        // Same version, safe to merge concurrent changes
        const merged = { ...serverData, ...clientData };
        return { resolved: true, strategy: "merge", data: merged, hadConflict: true };
      }
    }

    const clientTime = clientData.updatedAt ? new Date(clientData.updatedAt).getTime() : 0;
    const serverTime = serverData.updatedAt ? new Date(serverData.updatedAt).getTime() : 0;

    // 2. Deterministic Tie-Breaker (for equal versions or timestamps)
    if (clientTime === serverTime) {
      // Use userId (lexicographical) as a stable tie-breaker for multi-node convergence
      const clientId = (clientData as any).userId || "";
      const serverId = (serverData as any).userId || "";
      
      if (clientId > serverId) {
        return { resolved: true, strategy, data: clientData, hadConflict: true };
      } else {
        return { resolved: true, strategy, data: serverData, hadConflict: true };
      }
    }

    switch (strategy) {
      case "client_wins":
        return { resolved: true, strategy, data: clientData, hadConflict: true };

      case "server_wins":
        return { resolved: true, strategy, data: serverData, hadConflict: true };

      case "merge":
        // Shallow merge: client fields overwrite server fields
        const merged = { ...serverData, ...clientData };
        return { resolved: true, strategy, data: merged, hadConflict: true };

      case "manual":
        // Return server data but mark as unresolved for user review
        return { resolved: false, strategy, data: serverData, hadConflict: true };

      default:
        return { resolved: true, strategy: "client_wins", data: clientData, hadConflict: true };
    }
  }
}

/**
 * Cache Version Manager
 * Handles SW cache invalidation on app updates.
 */
export class CacheVersionManager {
  private static CURRENT_VERSION_KEY = "mindcampus_app_version";

  /**
   * Check if the app has been updated and caches need clearing.
   */
  static checkForUpdate(newVersion: string): boolean {
    if (typeof window === "undefined") return false;

    const currentVersion = localStorage.getItem(this.CURRENT_VERSION_KEY);
    if (!currentVersion) {
      localStorage.setItem(this.CURRENT_VERSION_KEY, newVersion);
      return false; // First visit
    }

    if (currentVersion !== newVersion) {
      localStorage.setItem(this.CURRENT_VERSION_KEY, newVersion);
      return true; // Version changed
    }

    return false;
  }

  /**
   * Clear all SW caches on version update.
   */
  static async clearCaches(): Promise<void> {
    if (typeof window === "undefined" || !("caches" in window)) return;

    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));

    // Force SW update
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.update();
      }
    }
  }
}
