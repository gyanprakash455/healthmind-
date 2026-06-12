import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function verifyUniversityAccess(userEmail: string, userId: string): Promise<boolean> {
  const domain = userEmail.split('@')[1]?.toLowerCase();
  const supabase = await createSupabaseServerClient();
  if (!supabase || !domain) return false;

  let admin;
  try {
    admin = createSupabaseAdminClient();
  } catch {
    return false;
  }

  try {
    const { data: tenantDomain } = await admin
      .from('tenant_domains')
      .select('tenant_id, verified')
      .eq('domain', domain)
      .eq('verified', true)
      .maybeSingle();

    if (!tenantDomain?.tenant_id) return false;

    const { data: contract } = await admin
      .from('tenant_contracts')
      .select('id, total_seats, active_seats, contract_end')
      .eq('institution_id', tenantDomain.tenant_id)
      .gt('contract_end', new Date().toISOString())
      .maybeSingle();

    if (!contract || contract.active_seats >= contract.total_seats) return false;

    const { data: existingSeat } = await admin
      .from('seat_assignments')
      .select('id')
      .eq('assigned_user_id', userId)
      .maybeSingle();

    if (!existingSeat) {
      const { error: seatError } = await admin.from('seat_assignments').insert({
        tenant_contract_id: contract.id,
        assigned_user_id: userId,
      });

      if (seatError) return false;

      await admin
        .from('tenant_contracts')
        .update({ active_seats: contract.active_seats + 1 })
        .eq('id', contract.id);

      await admin
        .from('seat_inventory')
        .upsert({
          tenant_contract_id: contract.id,
          user_id: userId,
          state: 'assigned',
          assigned_at: new Date().toISOString(),
          expires_at: contract.contract_end,
        }, { onConflict: 'tenant_contract_id,user_id' });

      await admin
        .from('profiles')
        .update({
          current_plan: 'university',
          entitlement_source: 'university',
        })
        .eq('id', userId);

      await admin.from('audit_logs').insert({
        institution_id: tenantDomain.tenant_id,
        actor_id: userId,
        action: 'university_access_verified',
        entity_type: 'profile',
        entity_id: userId,
        metadata: { domain },
      });

      return true;
    }

    return true;
  } catch (error) {
    console.error('Error verifying university access:', error);
    return false;
  }
}
