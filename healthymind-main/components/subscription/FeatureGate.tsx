'use client';

import React, { useState } from 'react';
import { useEntitlements } from '@/hooks/useEntitlements';
import { PricingModal } from './PricingModal';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FeatureGateProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  featureName?: string;
  featureKey?: string;
  hideCompletely?: boolean;
}

export function FeatureGate({
  children,
  fallback,
  featureName = 'this feature',
  featureKey,
  hideCompletely = false,
}: FeatureGateProps) {
  const { isLoading, isPremium, hasFeature } = useEntitlements();
  const [showPricing, setShowPricing] = useState(false);

  if (isLoading) {
    return <div className="animate-pulse bg-muted h-full w-full rounded-xl min-h-[150px]"></div>;
  }

  const hasAccess = featureKey ? hasFeature(featureKey) : isPremium;

  if (hasAccess) {
    return <>{children}</>;
  }

  if (hideCompletely) {
    return null;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <>
      <div className="relative group overflow-hidden rounded-xl h-full">
        <div className="blur-sm opacity-50 select-none pointer-events-none transition-all duration-300 group-hover:blur-[2px] h-full">
          {children}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-background/40 backdrop-blur-[2px] z-10 transition-all duration-300 group-hover:bg-background/60">
          <div className="bg-background shadow-lg border rounded-full p-4 mb-4 flex items-center justify-center">
            <Lock className="h-6 w-6 text-muted-foreground" />
          </div>
          <h4 className="text-lg font-bold text-center mb-2">Unlock {featureName}</h4>
          <p className="text-sm text-muted-foreground text-center mb-6 max-w-[200px]">
            Upgrade to premium to access full insights and capabilities.
          </p>
          <Button onClick={() => setShowPricing(true)} className="shadow-md bg-[var(--brand-strong)] hover:bg-[var(--brand)]">
            Unlock Premium
          </Button>
        </div>
      </div>
      
      <PricingModal isOpen={showPricing} onClose={() => setShowPricing(false)} />
    </>
  );
}
