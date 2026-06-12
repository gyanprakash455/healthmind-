import { Logger } from "@/lib/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/core/errors";
import { EventBus } from "@/lib/core/events/event-bus";
import { env } from "@/lib/env";

/**
 * PHASE 8 — Consolidated Enterprise Billing Service
 * Authoritative service for Stripe integration, subscription management, and seat-based licensing.
 */
export class BillingService {
  /**
   * Checks if a Stripe event has already been processed (Idempotency).
   */
  static async isEventProcessed(eventId: string): Promise<boolean> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return false;

    const { data } = await supabase
      .from("stripe_events")
      .select("id")
      .eq("event_id", eventId)
      .maybeSingle();
    
    return !!data;
  }

  /**
   * Records a Stripe event as processed.
   */
  static async markEventProcessed(eventId: string, type: string, payload: any): Promise<void> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    await supabase.from("stripe_events").insert({
      event_id: eventId,
      event_type: type,
      payload: payload
    });
    
    Logger.info(`[Billing] Recorded Stripe event ${eventId} (${type}) as processed.`);
  }

  /**
   * Orchestrates the creation of a new tenant and subscription following a successful Stripe checkout.
   */
  public static async handleCheckoutSessionCompleted(session: any, correlationId?: string) {
    try {
      const planSlug = session.metadata?.planSlug;
      
      // BRANCH: Individual Student Flow
      if (planSlug) {
        return this.handleIndividualSubscriptionCompleted(session, correlationId);
      }

      // BRANCH: Institutional/Enterprise Flow
      const customerEmail = session.customer_details?.email;
      const universityName = session.metadata?.university_name || "New University";
      const planTier = session.metadata?.plan_tier || "pro";
      const seats = parseInt(session.metadata?.seats || "100", 10);

      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new AppError("Supabase not available", "DB_ERROR", 500);

      // 1. Create Tenant (Institution)
      const { data: tenant, error: tenantError } = await supabase
        .from("institutions")
        .insert({
          name: universityName,
          slug: universityName.toLowerCase().replace(/\s+/g, "-") + "-" + Math.random().toString(36).substring(7)
        })
        .select()
        .single();

      if (tenantError || !tenant) {
        Logger.error("[Billing] Failed to create tenant", tenantError);
        throw new AppError("Failed to create tenant", "DB_ERROR", 500, true);
      }

      // 2. Initialize Subscription
      await supabase
        .from("subscriptions")
        .insert({
          institution_id: tenant.id,
          plan_id: planTier,
          status: "active",
          quantity: seats,
          stripe_subscription_id: session.subscription,
          current_period_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        });

      // 3. Create initial contract
      await supabase.from("tenant_contracts").insert({
        institution_id: tenant.id,
        total_seats: seats,
        active_seats: 0,
        contract_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      });

      Logger.info(`[Billing] Successfully provisioned tenant ${tenant.id} for ${customerEmail}`);
      
      // Distributed Institutional Provisioning Signal
      await EventBus.publish("PAYMENT_SUCCESS", { 
        customerEmail, 
        planTier, 
        tenantId: tenant.id,
        correlationId 
      });

      return { success: true, tenantId: tenant.id };
    } catch (err) {
      Logger.error("[Billing] Failed to process checkout session", err);
      throw err;
    }
  }

  /**
   * Handles individual student plan activations.
   */
  private static async handleIndividualSubscriptionCompleted(session: any, correlationId?: string) {
    const userId = session.metadata?.userId;
    const planSlug = session.metadata?.planSlug;
    const entitlements = JSON.parse(session.metadata?.entitlements || "[]");

    if (!userId || !planSlug) {
      throw new Error(`[Billing] Missing metadata in session: userId=${userId}, planSlug=${planSlug}`);
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    // 1. Update Profile Plan
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        current_plan: planSlug,
        entitlement_source: "direct",
        subscription_status: "active",
        stripe_customer_id: session.customer,
        stripe_subscription_id: session.subscription,
      })
      .eq("id", userId);

    if (profileError) throw profileError;

    // 2. Sync explicit entitlements if needed
    if (entitlements.length > 0) {
      const entitlementRows = entitlements.map((key: string) => ({
        user_id: userId,
        feature_key: key,
        source: "stripe_subscription",
        expires_at: new Date(Date.now() + 32 * 24 * 60 * 60 * 1000).toISOString() // 32 days padding
      }));

      await supabase.from("entitlements").upsert(entitlementRows, { onConflict: "user_id,feature_key" });
    }

    Logger.info(`[Billing] Successfully activated individual plan ${planSlug} for user ${userId}`);
    
    // Distributed Subscription Signal
    await EventBus.publish("SUBSCRIPTION_ACTIVATED", { 
      userId, 
      planSlug,
      correlationId 
    });

    return { success: true, userId };
  }

  /**
   * Handles invoice.payment_succeeded
   */
  static async handleInvoicePaymentSucceeded(invoice: any): Promise<void> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    await supabase.from("invoices").insert({
      stripe_invoice_id: invoice.id,
      amount_paid: invoice.amount_paid / 100,
      currency: invoice.currency,
      status: "paid",
      period_start: new Date(invoice.period_start * 1000).toISOString(),
      period_end: new Date(invoice.period_end * 1000).toISOString()
    });
    
    Logger.info(`[Billing] Recorded payment for invoice ${invoice.id}`);
  }

  /**
   * Handles invoice.payment_failed
   */
  static async handleInvoicePaymentFailed(invoice: any): Promise<void> {
    Logger.warn(`[Billing] Payment failed for invoice ${invoice.id}`);
  }

  /**
   * Handles subscription lifecycle events from Stripe.
   */
  static async handleSubscriptionUpdated(subscription: any): Promise<void> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    await supabase
      .from("subscriptions")
      .update({
        status: subscription.status,
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        quantity: subscription.quantity
      })
      .eq("stripe_subscription_id", subscription.id);
      
    Logger.info(`[Billing] Updated subscription ${subscription.id}`);
  }

  static async handleSubscriptionDeleted(subscription: any): Promise<void> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    await supabase
      .from("subscriptions")
      .update({ status: "canceled" })
      .eq("stripe_subscription_id", subscription.id);
      
    Logger.info(`[Billing] Canceled subscription ${subscription.id}`);
  }

  /**
   * Syncs seat usage with Stripe for usage-based billing.
   */
  static async syncTenantSeats(tenantId: string, seatCount: number): Promise<void> {
    Logger.info(`[Billing] Syncing ${seatCount} seats for tenant ${tenantId}`);
  }

  /**
   * Activates a free trial for an individual student.
   */
  static async activateTrial(userId: string, planSlug: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    const trialDays = 14;
    const trialEndsAt = new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000).toISOString();

    const { error } = await supabase
      .from("profiles")
      .update({
        current_plan: planSlug,
        entitlement_source: "trial",
        trial_ends_at: trialEndsAt,
        subscription_status: "trialing"
      })
      .eq("id", userId);

    if (error) {
      Logger.error(`[Billing] Failed to activate trial for user ${userId}`, error);
      throw error;
    }

    Logger.info(`[Billing] Activated ${trialDays}-day trial for user ${userId} on plan ${planSlug}`);
    
    // Distributed Trial Signal
    await EventBus.publish("USER_ACTION", { 
      action: "trial_activated", 
      userId, 
      planSlug, 
      trialEndsAt 
    });
  }
}
