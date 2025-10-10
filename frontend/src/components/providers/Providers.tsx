'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, useEffect } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 2,
          },
        },
      })
  );

  useEffect(() => {
    const initAuth = async () => {
      if (typeof window === 'undefined') return;

      try {
        const { useAuthStore } = await import('@/lib/stores/auth.store');
        const authState = useAuthStore.getState();
        
        if (authState.initialize) {
          await authState.initialize();
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
      }
    };
    
    initAuth();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}