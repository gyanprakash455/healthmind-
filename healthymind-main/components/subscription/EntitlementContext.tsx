'use client';

import React, { createContext, useContext, useState } from 'react';
import type { ServerEntitlements } from '@/lib/subscription/server';

export interface EntitlementContextValue {
  features: string[];
  source: string;
  isLoading: boolean;
  isPremium: boolean;
  hasFeature: (featureKey: string) => boolean;
}

const defaultContext: EntitlementContextValue = {
  features: [],
  source: 'none',
  isLoading: true, // true if not provided by server
  isPremium: false,
  hasFeature: () => false,
};

const EntitlementContext = createContext<EntitlementContextValue>(defaultContext);

export function EntitlementProvider({
  children,
  initialData,
}: {
  children: React.ReactNode;
  initialData?: ServerEntitlements;
}) {
  const [data] = useState<EntitlementContextValue>(() => {
    if (initialData) {
      return {
        features: initialData.features,
        source: initialData.source,
        isLoading: false,
        isPremium: initialData.source !== 'free' && initialData.source !== 'error',
        hasFeature: (key: string) => initialData.features.includes(key),
      };
    }
    return defaultContext;
  });

  return (
    <EntitlementContext.Provider value={data}>
      {children}
    </EntitlementContext.Provider>
  );
}

export function useEntitlements() {
  return useContext(EntitlementContext);
}
