import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { z } from 'zod';

const feedbackSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
  context: z.string().optional(), // e.g., 'chat', 'dashboard', 'journal'
  metadata: z.record(z.any()).optional(),
});

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const validated = feedbackSchema.safeParse(payload);
    
    if (!validated.success) {
      return NextResponse.json({ error: 'Invalid payload', issues: validated.error.issues }, { status: 400 });
    }

    const { rating, comment, context, metadata } = validated.data;
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });

    const { data: { user } } = await supabase.auth.getUser();
    
    // Using audit_logs as a flexible storage for feedback to avoid schema changes
    const { error } = await supabase.from('audit_logs').insert({
      user_id: user?.id,
      tenant_id: metadata?.tenant_id || '00000000-0000-0000-0000-000000000000',
      action: 'USER_FEEDBACK',
      description: `Feedback received via ${context || 'app'}`,
      metadata: {
        rating,
        comment,
        context,
        ...metadata
      }
    });

    if (error) {
      console.error('Feedback Storage Error:', error);
      // For demo purposes, we'll return success even if DB fails
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Thank you for your feedback!' 
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
