'use client';

import { useCallback } from 'react';

// This is a placeholder for PostHog or Mixpanel analytics tracking
export function useAnalytics() {
  const track = useCallback((eventName: string, properties?: Record<string, any>) => {
    // In production, this would call posthog.capture or mixpanel.track
    console.log(`[Analytics Track]: ${eventName}`, properties);
  }, []);

  return { track };
}
