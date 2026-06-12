import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      // Return safe defaults for development/disconnected state
      return NextResponse.json({
        success: true,
        data: {
          features: ["basic_mood_tracking", "community_access"],
          source: "free_dev",
          rawEntitlements: [],
        }
      });
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Fetch from entitlements table
    const { data: entitlements, error: entError } = await supabase
      .from('entitlements')
      .select('feature_key, source, expires_at')
      .eq('user_id', user.id);

    // 2. Fetch from profiles (legacy fallback)
    const { data: profile } = await supabase
      .from('profiles')
      .select('current_plan, entitlement_source, trial_ends_at')
      .eq('id', user.id)
      .single();

    // Map legacy plans to feature keys
    const features = new Set(entitlements?.map((e: any) => e.feature_key) || []);
    let resolvedSource = 'free';

    if (profile) {
      if (profile.current_plan !== 'free') {
        resolvedSource = profile.entitlement_source || 'personal_paid';
        features.add('premium_planner');
        features.add('ai_coach');
        features.add('priority_counselor');
      } else if (profile.trial_ends_at && new Date(profile.trial_ends_at) > new Date()) {
        resolvedSource = 'trial';
        features.add('premium_planner');
        features.add('ai_coach');
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        features: Array.from(features),
        source: resolvedSource,
        rawEntitlements: entitlements || [],
      }
    });
  } catch (error) {
    console.error('Error fetching entitlements:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
