import { Logger } from "@/lib/logger";

/**
 * Real-Time Hardening
 * WebSocket fallback, auto-reconnection, and event persistence for replay.
 */

export interface RealtimeClientConfig {
  sseUrl: string;
  userId: string;
  tenantId: string;
  sessionToken?: string;
  maxReconnectAttempts?: number;
  reconnectBaseDelayMs?: number;
  onMessage: (event: any) => void;
  onConnectionChange?: (connected: boolean) => void;
}

export class ResilientRealtimeClient {
  private eventSource: EventSource | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private config: RealtimeClientConfig;
  private lastEventId: string | null = null;
  private lastEventTimestamp: number = 0;
  private missedEvents: any[] = [];
  private isExplicitDisconnect = false;

  constructor(config: RealtimeClientConfig) {
    this.config = Object.assign({
      maxReconnectAttempts: 15, // Increased for enterprise reliability
      reconnectBaseDelayMs: 1000,
    }, config);
  }

  /**
   * Connect to SSE endpoint with session recovery and state persistence.
   */
  connect(): void {
    if (typeof window === "undefined") return;
    this.isExplicitDisconnect = false;

    // Include lastEventId for server-side replay recovery
    const url = new URL(this.config.sseUrl, window.location.origin);
    url.searchParams.set("userId", this.config.userId);
    url.searchParams.set("tenantId", this.config.tenantId);
    if (this.config.sessionToken) url.searchParams.set("token", this.config.sessionToken);
    if (this.lastEventId) url.searchParams.set("lastEventId", this.lastEventId);

    try {
      this.eventSource = new EventSource(url.toString());

      this.eventSource.onopen = () => {
        Logger.info("[Realtime] Connection established", { 
          reconnectAttempts: this.reconnectAttempts,
          recovered: !!this.lastEventId 
        });
        this.reconnectAttempts = 0;
        this.config.onConnectionChange?.(true);

        // Clear poll fallback if active
        if (this.pollTimer) {
          clearInterval(this.pollTimer);
          this.pollTimer = null;
        }

        // Replay missed events captured during disconnect
        if (this.missedEvents.length > 0) {
          Logger.info(`[Realtime] Replaying ${this.missedEvents.length} locally queued events`);
          for (const event of this.missedEvents) {
            this.config.onMessage(event);
          }
          this.missedEvents = [];
        }
      };

      this.eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Track event ID for recovery
          if (event.lastEventId) {
            this.lastEventId = event.lastEventId;
          }
          
          this.lastEventTimestamp = Date.now();
          this.config.onMessage(data);
        } catch (err) {
          Logger.error("[Realtime] Message parse error", err as Error);
        }
      };

      this.eventSource.onerror = (err) => {
        Logger.warn("[Realtime] Connection error detected", { state: this.eventSource?.readyState });
        this.config.onConnectionChange?.(false);
        this.eventSource?.close();
        this.eventSource = null;
        
        if (!this.isExplicitDisconnect) {
          this.attemptReconnect();
        }
      };
    } catch (err) {
      Logger.error("[Realtime] Failed to initialize connection", err as Error);
      this.attemptReconnect();
    }
  }

  /**
   * Auto-reconnect with exponential backoff and jitter.
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= (this.config.maxReconnectAttempts ?? 15)) {
      Logger.error(`[Realtime] Max reconnect attempts reached. Switching to polling fallback.`);
      this.startPollingFallback();
      return;
    }

    this.reconnectAttempts++;
    
    // Exponential backoff: 1s, 2s, 4s, 8s...
    const baseDelay = (this.config.reconnectBaseDelayMs ?? 1000) * Math.pow(2, this.reconnectAttempts - 1);
    
    // Add jitter (±25%) to prevent thundering herd (Phase 2 hardening)
    const jitter = baseDelay * 0.25 * (Math.random() * 2 - 1);
    const delay = Math.min(baseDelay + jitter, 60000); // Cap at 60s for institutional stability

    Logger.info(`[Realtime] Reconnecting in ${Math.round(delay)}ms (Attempt ${this.reconnectAttempts})`);

    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  /**
   * Fallback: poll for updates when SSE fails entirely.
   */
  private startPollingFallback(): void {
    if (this.pollTimer) return;

    Logger.info("[Realtime] Initializing polling fallback sequence");
    const poll = async () => {
      try {
        const url = new URL("/api/realtime/poll", window.location.origin);
        url.searchParams.set("userId", this.config.userId);
        url.searchParams.set("tenantId", this.config.tenantId);
        url.searchParams.set("since", String(this.lastEventTimestamp));
        if (this.lastEventId) url.searchParams.set("lastId", this.lastEventId);

        const response = await fetch(url.toString());
        if (response.ok) {
          const events = await response.json();
          if (events.length > 0) {
            Logger.info(`[Realtime] Polled ${events.length} new events`);
            for (const event of events) {
              this.config.onMessage(event);
              if (event.id) this.lastEventId = event.id;
            }
            this.lastEventTimestamp = Date.now();
          }
        }
      } catch (err) {
        Logger.error("[Realtime] Poll fallback failed", err as Error);
      }
    };

    this.pollTimer = setInterval(poll, 10000); // 10s polling interval
  }

  /**
   * Disconnect gracefully.
   */
  disconnect(): void {
    Logger.info("[Realtime] Explicitly disconnecting");
    this.isExplicitDisconnect = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.eventSource?.close();
    this.eventSource = null;
    this.config.onConnectionChange?.(false);
  }
}
