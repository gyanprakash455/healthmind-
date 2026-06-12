import { ErrorTracker } from "../core/obs/error-tracker";

/**
 * Offline Queue Client Helper
 * Call from the browser to queue actions when offline.
 * These get replayed via the Service Worker when connectivity returns.
 */

const DB_NAME = "MindCampusOffline";
const STORE_NAME = "mindcampus-offline-queue";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export interface OfflineAction {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
  timestamp: string;
}

/**
 * Queue an API action for offline replay.
 */
export async function queueOfflineAction(action: Omit<OfflineAction, "timestamp">): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);

  store.add({
    ...action,
    timestamp: new Date().toISOString(),
  });

  // Request background sync if available
  if ("serviceWorker" in navigator && "sync" in (navigator.serviceWorker as any)) {
    const registration = await navigator.serviceWorker.ready;
    await (registration as any).sync.register("sync-offline-actions");
  }
}

/**
 * Check if browser is online.
 */
export function isOnline(): boolean {
  return typeof navigator !== "undefined" ? navigator.onLine : true;
}

/**
 * Wrapper: Execute fetch or queue for offline.
 */
export async function resilientFetch(url: string, options: RequestInit = {}): Promise<Response | null> {
  if (isOnline()) {
    try {
      return await fetch(url, options);
    } catch {
      // Network error despite navigator.onLine — queue it
    }
  }

  await queueOfflineAction({
    url,
    method: options.method || "GET",
    headers: (options.headers as Record<string, string>) || {},
    body: typeof options.body === "string" ? options.body : JSON.stringify(options.body),
  });

  return null; // Indicates queued for offline
}

import { ConflictResolver } from "./conflict-resolution";

/**
 * Replay all queued offline actions.
 * Usually called by the Service Worker or on manual sync.
 */
export async function replayQueue(): Promise<{ total: number; successful: number; conflicts: number }> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  const actions: (OfflineAction & { id: number })[] = await new Promise((resolve) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
  });

  const results = { total: actions.length, successful: 0, conflicts: 0 };

  for (const action of actions) {
    try {
      const success = await processAction(action);
      if (success) {
        results.successful++;
        // Remove from DB if successful
        const delTx = db.transaction(STORE_NAME, "readwrite");
        delTx.objectStore(STORE_NAME).delete(action.id);
      }
    } catch (err) {
      ErrorTracker.capture(err, { 
        code: "OFFLINE_REPLAY_FAILED", 
        requestPayload: { actionId: action.id, url: action.url } 
      });
    }
  }

  return results;
}

async function processAction(action: OfflineAction): Promise<boolean> {
  // Deterministic Merge Logic:
  // Before replaying a PUT/PATCH, we fetch the current server state
  // to check for conflicts since we went offline.
  
  if (action.method === "PUT" || action.method === "PATCH") {
    const serverStateResponse = await fetch(action.url, { method: "GET", headers: action.headers });
    if (serverStateResponse.ok) {
      const serverData = await serverStateResponse.json();
      const clientData = JSON.parse(action.body);
      
      const resolution = ConflictResolver.resolve(clientData, serverData, "merge");
      
      if (resolution.hadConflict) {
        console.warn("[OfflineQueue] Conflict detected and merged for", action.url);
        action.body = JSON.stringify(resolution.data);
      }
    }
  }

  const response = await fetch(action.url, {
    method: action.method,
    headers: action.headers,
    body: action.body
  });

  return response.ok;
}
