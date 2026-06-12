import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { INDIVIDUAL_PLANS } from "@/config/pricing";

export async function POST(request: Request) {
  try {
    const { planSlug } = await request.json();
    const supabase = await createSupabaseServerClient();
    
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
    }

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find plan from centralized config
    const plan = INDIVIDUAL_PLANS.find(p => p.slug === planSlug);
    
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan selected" }, { status: 400 });
    }

    // Determine price ID - prioritize environment variables
    const priceId = plan.stripePriceId;

    const sessionOptions: any = {
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `MindCampus ${plan.name} Plan`,
              description: plan.description,
            },
            unit_amount: plan.priceAmount * 100, // Amount in paisa
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
      customer_email: user.email,
      metadata: {
        userId: user.id,
        planSlug: plan.slug,
        entitlements: JSON.stringify(plan.entitlements),
      },
    };

    // If we have a real price ID in env, use it instead of inline price_data
    if (priceId) {
      sessionOptions.line_items[0] = {
        price: priceId,
        quantity: 1,
      };
    }

    const session = await stripe.checkout.sessions.create(sessionOptions);

    return NextResponse.json({ url: session.url });

  } catch (error: any) {
    console.error("[Stripe] Checkout Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
