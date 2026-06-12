"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Logger } from "@/lib/logger";

interface CheckoutButtonProps {
  planSlug: string;
  label: string;
  variant?: "default" | "outline" | "secondary" | "ghost" | "link";
  className?: string;
}

export function CheckoutButton({ 
  planSlug, 
  label, 
  variant = "default",
  className 
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const supabase = createSupabaseBrowserClient();

  const handleCheckout = async () => {
    Logger.info(`[Checkout] Initiating flow for plan: ${planSlug}`);
    setLoading(true);
    try {
      // 1. Check Auth Proactively
      if (!supabase) {
        Logger.error("[Checkout] Supabase client failed to initialize");
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        // Preserve redirect and plan for callback route
        const redirectPath = `/pricing`;
        window.location.href = `/auth/sign-in?redirectTo=${encodeURIComponent(redirectPath)}&plan=${planSlug}`;
        return;
      }

      // 2. Initiate Stripe Session
      const response = await fetch("/api/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug }),
      });
      
      const data = await response.json();
      
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || "Failed to initiate checkout");
      }
    } catch (err) {
      console.error("[Checkout] Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button 
      variant={variant}
      className={cn("relative mt-8 w-full h-12 rounded-xl font-bold group", className)} 
      onClick={handleCheckout} 
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin mr-2" />
      ) : (
        <span className="flex items-center justify-center gap-2">
          {label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      )}
    </Button>
  );
}
