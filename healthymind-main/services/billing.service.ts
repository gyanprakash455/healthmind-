import { EventBus } from "@/lib/core/events/event-bus";
import { AppError } from "@/lib/core/errors";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export class BillingService {
  public static async processCheckoutSession(payload: any, correlationId?: string) {
    try {
      const session = payload.data?.object;
      if (!session) {
        throw new AppError("Invalid session payload", "INVALID_PAYLOAD", 400);
      }

      const customerEmail = session.customer_details?.email;
      const universityName = session.metadata?.university_name || "New University";
      const planTier = session.metadata?.plan_tier || "pro";
      const seats = parseInt(session.metadata?.seats || "100", 10);

      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new AppError("Supabase not available", "DB_ERROR", 500);

      const { data: tenant, error: tenantError } = await supabase
        .from("institutions")
        .insert({
          name: universityName,
          slug: universityName.toLowerCase().replace(/\s+/g, "-") + "-" + Math.random().toString(36).substring(7)
        })
        .select()
        .single();

      if (tenantError || !tenant) {
        throw new AppError("Failed to create tenant", "DB_ERROR", 500, true);
      }

      await supabase
        .from("tenant_subscriptions")
        .insert({
          tenant_id: tenant.id,
          plan_tier: planTier,
          status: "active",
          seat_limit: seats,
          billing_cycle: "yearly",
          current_period_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        });

      await EventBus.publish("PAYMENT_SUCCESS", { 
        customerEmail, 
        planTier, 
        tenantId: tenant.id,
        correlationId 
      });

      return { success: true, tenantId: tenant.id };
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError("Failed to process billing webhook", "BILLING_ERROR", 500, false, "error", correlationId);
    }
  }
}
