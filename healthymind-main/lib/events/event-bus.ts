import { EventEmitter } from "events";

/**
 * Legacy EventBus Compatibility Layer
 * Wraps EventEmitter to provide .emit and .on for existing services.
 * In a future phase, this should be migrated to the core/events/EventBus.
 */
class EventBus extends EventEmitter {
  private static instance: EventBus;

  private constructor() {
    super();
    this.setMaxListeners(100);
  }

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public emit(event: string, payload: any): boolean {
    console.log(`[EventBus] Emitting: ${event}`, payload);
    return super.emit(event, payload);
  }
}

export const eventBus = EventBus.getInstance();
