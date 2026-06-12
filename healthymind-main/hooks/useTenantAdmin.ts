'use client';

import { useState, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export interface TenantData {
  id: string;
  name: string;
  domain: string;
  totalSeats: number;
  activeSeats: number;
}

export function useTenantAdmin() {
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const fetchTenantData = async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return;
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) return;

        // In a real app, query tenant_contracts where admin matches user.id
        // For now, mock the response for the UI testing
        if (isMounted) {
          setTenant({
            id: 'mock-tenant-id',
            name: 'Stanford University',
            domain: 'stanford.edu',
            totalSeats: 5000,
            activeSeats: 3421,
          });
        }
      } catch (error) {
        console.error('Error fetching tenant data', error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchTenantData();

    return () => {
      isMounted = false;
    };
  }, []);

  return { tenant, isLoading };
}
