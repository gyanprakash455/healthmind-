'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { WellnessEngine } from '@/lib/wellness/engine';
import { revalidatePath } from 'next/cache';

export async function assignExercisesToStudent(studentId: string, tenantId: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error('Supabase not available');

  // 1. Get the recommendations for the student
  const { exercises } = await WellnessEngine.getRecommendations(studentId, tenantId);

  // 2. Insert them as assigned sessions
  const sessionsToInsert = exercises.map((exercise: { id: string }) => ({
    user_id: studentId,
    tenant_id: tenantId,
    exercise_id: exercise.id,
    status: 'assigned',
  }));

  if (sessionsToInsert.length > 0) {
    const { error } = await supabase.from('user_exercise_sessions').insert(sessionsToInsert);
    if (error) {
      console.error('Error assigning exercises:', error);
      throw new Error('Failed to assign exercises');
    }
  }

  revalidatePath(`/counselor/student/${studentId}`);
}
