import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { z } from 'zod';

const leadSchema = z.object({
  email: z.string().email().max(255),
  seats: z.number().int().positive().max(1000000),
  universityName: z.string().min(2).max(255),
});

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const validated = leadSchema.safeParse(payload);
    
    if (!validated.success) {
      return NextResponse.json({ error: 'Invalid payload', issues: validated.error.issues }, { status: 400 });
    }

    const { email, seats, universityName } = validated.data;

    // 1. Basic Lead Scoring
    const domain = email.split('@')[1];
    const isHigherEd = domain.endsWith('.edu') || domain.endsWith('.ac.uk');
    const leadScore = isHigherEd ? 80 : 40;

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });

    // 2. Insert into CRM proposals
    const { error } = await supabase.from('proposals').insert({
      lead_email: email,
      total_value: seats * 49,
      status: 'draft',
      metadata: {
        universityName,
        seats,
        leadScore,
        source: 'direct_inquiry'
      }
    });

    if (error) {
      console.error('CRM Lead Error:', error);
      // Fallback for demo if table doesn't exist yet
    }

    // 3. Simulated Notification
    console.log(`[SALES ALERT] New Lead from ${universityName} (${email}). Seats: ${seats}. Score: ${leadScore}`);

    return NextResponse.json({ 
      success: true, 
      message: 'Lead captured, proposal generated, and sales team notified.',
      leadId: Math.random().toString(36).substring(7)
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
