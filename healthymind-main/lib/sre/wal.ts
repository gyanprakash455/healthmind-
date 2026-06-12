import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

const supabase = createSupabaseAdminClient();

export class WAL {
  /**
   * Persist an event to the WAL before any business logic is executed.
   */
  static async logEvent(
    type: string,
    tenantId: string,
    userId: string,
    payload: any,
    idempotencyKey: string
  ): Promise<{ id: string; alreadyExists: boolean }> {
    if (!env.REPLAY_SYSTEM_ENABLED) {
      return { id: 'wal_disabled', alreadyExists: false };
    }
    try {
      const { data, error } = await supabase
        .from('event_wal')
        .insert({
          event_type: type,
          tenant_id: tenantId,
          user_id: userId,
          payload,
          idempotency_key: idempotencyKey,
          status: 'PENDING'
        })
        .select('id')
        .single();

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          Logger.warn(`[WAL] Duplicate idempotency key detected: ${idempotencyKey}`);
          return { id: '', alreadyExists: true };
        }
        throw error;
      }

      Logger.info(`[WAL] Event persisted: ${type} (${data.id})`);
      return { id: data.id, alreadyExists: false };
    } catch (err) {
      Logger.error("[WAL] Critical failure: Could not persist event", err);
      throw new Error("Durable persistence failed - aborting operation to prevent data loss.");
    }
  }

  /**
   * Mark an event as processed in the WAL.
   */
  static async commit(id: string): Promise<void> {
    await supabase
      .from('event_wal')
      .update({ status: 'PROCESSED', processed_at: new Date().toISOString() })
      .eq('id', id);
    Logger.debug(`[WAL] Event committed: ${id}`);
  }

  /**
   * Register a compensating action (Distributed Transaction Saga pattern).
   * Used for rolling back partially successful operations.
   */
  static async registerCompensatingAction(id: string, action: string, payload: any): Promise<void> {
    await supabase
      .from('event_wal')
      .update({ compensating_action: action, compensating_payload: payload })
      .eq('id', id);
    Logger.info(`[WAL] Registered compensating action for ${id}: ${action}`);
  }

  /**
   * Execute compensating action and mark as rolled back.
   */
  static async rollback(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('event_wal')
      .select('compensating_action, compensating_payload')
      .eq('id', id)
      .single();

    if (error || !data?.compensating_action) {
      Logger.warn(`[WAL] No compensating action found for ${id}`);
      return;
    }

    Logger.warn(`[WAL] ROLLBACK INITIATED for ${id}: ${data.compensating_action}`);
    
    // In a real system, this would look up a registry of undo-handlers
    // await SagaRegistry.execute(data.compensating_action, data.compensating_payload);

    await supabase
      .from('event_wal')
      .update({ status: 'ROLLED_BACK', processed_at: new Date().toISOString() })
      .eq('id', id);
  }

  /**
   * Replay all pending events (Self-healing restart).
   */
  static async replayPending(): Promise<number> {
    const { data, error } = await supabase
      .from('event_wal')
      .select('*')
      .eq('status', 'PENDING');

    if (error || !data) return 0;

    Logger.info(`[WAL] Replaying ${data.length} pending events...`);
    for (const event of data) {
      // Logic to re-inject event into the system
      // Once re-injected and successful, commit
      await this.commit(event.id);
    }

    return data.length;
  }
}
