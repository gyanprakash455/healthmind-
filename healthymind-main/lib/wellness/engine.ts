import { createSupabaseServerClient } from '@/lib/supabase/server';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface WellnessScoreInput {
  moodScoreAvg: number; // 1-5
  journalSentimentScore: number; // -1 to 1
  panicEventsCount: number;
  flagsCount: number;
}

export class WellnessEngine {
  
  /**
   * Calculates a wellness risk score from 0-100 based on signals.
   * Higher score = higher risk.
   */
  static calculateRiskScore(inputs: WellnessScoreInput): number {
    let score = 0;
    
    // Mood: 1 (Very bad) to 5 (Very good). Lower mood = higher risk.
    // Invert mood: 1 -> 4, 2 -> 3, 3 -> 2, 4 -> 1, 5 -> 0. Multiply by 5 -> Max 20 points
    const moodImpact = (5 - Math.min(5, Math.max(1, inputs.moodScoreAvg))) * 5;
    score += moodImpact;
    
    // Journal Sentiment: -1 (Negative) to 1 (Positive). Lower sentiment = higher risk.
    // Map -1 to 1 into 0 to 2, invert -> 2 to 0. Multiply by 10 -> Max 20 points
    const sentimentImpact = (1 - inputs.journalSentimentScore) * 10;
    score += sentimentImpact;
    
    // Panic Events: High severity. Each panic event adds 20 points. Max 40 points.
    const panicImpact = Math.min(40, inputs.panicEventsCount * 20);
    score += panicImpact;
    
    // Flags (Counselor/System flags): Each flag adds 10 points. Max 20 points.
    const flagImpact = Math.min(20, inputs.flagsCount * 10);
    score += flagImpact;
    
    return Math.min(100, Math.round(score));
  }

  static getRiskLevel(score: number): RiskLevel {
    if (score <= 25) return 'low';
    if (score <= 50) return 'moderate';
    if (score <= 75) return 'high';
    return 'critical';
  }

  static async evaluateUserRisk(userId: string, tenantId: string): Promise<{ score: number; level: RiskLevel }> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      console.warn('Supabase not available, using mock risk evaluation');
      return { score: 45, level: 'moderate' };
    }

    // Fetch signals (using some mock/simplified aggregations for this enhancement)
    const [moodsRes, flagsRes] = await Promise.all([
      supabase.from('mood_entries').select('mood').eq('user_id', userId).order('created_at', { ascending: false }).limit(7),
      supabase.from('risk_flags').select('id', { count: 'exact' }).eq('student_id', userId)
    ]);

    const moods = moodsRes.data || [];
    const moodAvg = moods.length > 0 ? moods.reduce((acc: any, curr: any) => acc + curr.mood, 0) / moods.length : 3;

    // We simulate other signals if not fully present in DB
    const panicEventsCount = 0; // In a full prod app, we'd query crisis alerts table
    const journalSentimentScore = 0.5; // Simulated positive sentiment
    
    const score = this.calculateRiskScore({
      moodScoreAvg: moodAvg,
      journalSentimentScore,
      panicEventsCount,
      flagsCount: flagsRes.count || 0
    });

    const level = this.getRiskLevel(score);

    // Persist score
    await supabase.from('user_wellness_scores').insert({
      user_id: userId,
      tenant_id: tenantId,
      risk_score: score,
      calculated_risk_level: level,
      mood_score_avg: moodAvg,
      flags_count: flagsRes.count || 0
    });

    return { score, level };
  }

  static async getRecommendations(userId: string, tenantId: string) {
    const supabase = await createSupabaseServerClient();
    
    if (!supabase) {
       return {
         level: 'moderate',
         exercises: [
           { id: '1', title: 'Deep Breathing (Mock)', duration: '5 min', risk_level: 'low' },
           { id: '2', title: 'Grounding Exercise (Mock)', duration: '10 min', risk_level: 'moderate' }
         ]
       };
    }

    const { level } = await this.evaluateUserRisk(userId, tenantId);

    // Based on criticality, we filter the exercise library
    let allowedLevels: RiskLevel[] = [];
    
    if (level === 'low') {
      allowedLevels = ['low'];
    } else if (level === 'moderate') {
      allowedLevels = ['low', 'moderate'];
    } else if (level === 'high') {
      allowedLevels = ['high', 'moderate']; // Focus on calming/grounding
    } else if (level === 'critical') {
      allowedLevels = ['critical']; // Strictly safe, immediate support
    }

    const { data: exercises } = await supabase
      .from('exercise_library')
      .select('*')
      .in('risk_level', allowedLevels)
      .eq('is_active', true)
      .or(`tenant_id.is.null,tenant_id.eq.${tenantId}`);

    return {
      level,
      exercises: exercises || []
    };
  }
}
