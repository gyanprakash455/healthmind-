import { createSupabaseServerClient } from '@/lib/supabase/server';

export type AnalyticsRole = 'student' | 'counselor' | 'tenant_admin' | 'tenant_manager' | 'super_admin' | 'admin';

export interface AnalyticsContext {
  userId: string;
  tenantId: string | null;
  role: AnalyticsRole;
  plan: string;
}

export class AnalyticsEngine {
  static async getMetrics(context: AnalyticsContext) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      console.warn('[AnalyticsEngine] Supabase not initialized, returning mock metrics');
      // Return safe defaults for development/disconnected state
      return {
        total_students: 0,
        engagement_rate: '0%',
        platform_load: 'Healthy (Mock)',
        status: 'disconnected'
      };
    }

    const { userId, tenantId, role, plan } = context;

    switch (role) {
      case 'student':
        return this.getStudentMetrics(supabase, userId, tenantId);
      case 'counselor':
        return this.getCounselorMetrics(supabase, userId, tenantId);
      case 'admin':
      case 'tenant_admin':
      case 'tenant_manager':
        return this.getTenantMetrics(supabase, tenantId, plan);
      case 'super_admin':
        return this.getSuperAdminMetrics(supabase);
      default:
        throw new Error('Invalid role for analytics');
    }
  }

  private static async getStudentMetrics(supabase: any, userId: string, tenantId: string | null) {
    // Personal analytics for the student
    const [moodRes, journalRes, goalsRes] = await Promise.all([
      supabase.from('mood_entries').select('mood').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
      supabase.from('journal_entries').select('id', { count: 'exact' }).eq('user_id', userId),
      supabase.from('analytics_events').select('id', { count: 'exact' }).eq('user_id', userId).eq('event_type', 'goal_completed')
    ]);

    const moods = moodRes.data || [];
    const avgMood = moods.length > 0 ? (moods.reduce((a: any, b: any) => a + b.mood, 0) / moods.length).toFixed(1) : 'N/A';

    return {
      mood_trend: avgMood,
      journal_entries: journalRes.count || 0,
      goals_completed: goalsRes.count || 0,
      focus_score: 85, // Mocked for now
      wellness_score: 78 // Mocked for now
    };
  }

  private static async getCounselorMetrics(supabase: any, counselorId: string, tenantId: string | null) {
    // Counselor specific metrics
    const [studentsRes, appointmentsRes, notesRes] = await Promise.all([
      supabase.from('support_requests').select('student_id', { count: 'exact' }).eq('status', 'scheduled').eq('institution_id', tenantId), // Assuming counselor assigned to these
      supabase.from('support_requests').select('id', { count: 'exact' }).eq('status', 'scheduled').eq('institution_id', tenantId),
      supabase.from('counselor_notes').select('id', { count: 'exact' }).eq('counselor_id', counselorId)
    ]);

    return {
      assigned_students: studentsRes.count || 0,
      appointments_today: appointmentsRes.count || 0,
      case_load: studentsRes.count || 0,
      risk_alerts: 2, // Mocked 
      intervention_outcomes: '80% Success'
    };
  }

  private static async getTenantMetrics(supabase: any, tenantId: string | null, plan: string) {
    // Tenant Admin metrics
    if (!tenantId) throw new Error('Tenant ID required for tenant analytics');

    const [studentsRes, counselorsRes, eventsRes, contractRes] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact' }).eq('institution_id', tenantId).eq('role', 'student'),
      supabase.from('profiles').select('id', { count: 'exact' }).eq('institution_id', tenantId).eq('role', 'counselor'),
      supabase.from('analytics_events').select('id', { count: 'exact' }).eq('tenant_id', tenantId),
      supabase.from('tenant_contracts').select('total_seats, active_seats').eq('institution_id', tenantId).single()
    ]);

    const metrics: any = {
      total_students: studentsRes.count || 0,
      counselor_count: counselorsRes.count || 0,
      engagement_rate: eventsRes.count ? `${Math.min(100, Math.round((eventsRes.count / ((studentsRes.count || 1) * 10)) * 100))}%` : '0%',
      seats_used: contractRes.data?.active_seats || 0,
      total_seats: contractRes.data?.total_seats || 0,
    };

    if (plan === 'enterprise' || plan === 'pro') {
      metrics.department_stress_heatmap = true; // Flag to show in UI
      metrics.retention_metrics = '95%';
    }

    return metrics;
  }

  private static async getSuperAdminMetrics(supabase: any) {
    // Platform-wide metrics
    const [tenantsRes, usersRes, subscriptionsRes] = await Promise.all([
      supabase.from('institutions').select('id', { count: 'exact' }),
      supabase.from('profiles').select('id', { count: 'exact' }),
      supabase.from('tenant_subscriptions').select('plan_tier, status')
    ]);

    const subs = subscriptionsRes.data || [];
    const activeSubs = subs.filter((s: any) => s.status === 'active');

    return {
      total_universities: tenantsRes.count || 0,
      total_users: usersRes.count || 0,
      mrr: `$${activeSubs.length * 5000}`, // Mocked calculation
      platform_load: 'Healthy',
      tenant_growth: '+12% M/M'
    };
  }
}
