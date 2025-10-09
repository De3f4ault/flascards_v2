// components/providers/AuthGuard.tsx - Client-side Authentication Guard
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth.store';

// Loading spinner component
function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="text-center space-y-4">
        {/* Animated Logo */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/30 animate-pulse">
              <svg
                className="w-9 h-9 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            
            {/* Spinning border */}
            <div className="absolute inset-0 rounded-xl border-2 border-violet-500 border-t-transparent animate-spin" />
          </div>
        </div>

        {/* Loading text */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Loading FlashFlow
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Preparing your learning space...
          </p>
        </div>
      </div>
    </div>
  );
}

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, initialize } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);

  // Public routes that don't require authentication
  const publicRoutes = ['/', '/auth/login', '/auth/register', '/auth/forgot-password'];
  const isPublicRoute = publicRoutes.some((route) => pathname === route || pathname?.startsWith('/api'));

  useEffect(() => {
    // Initialize auth state on mount
    const initAuth = async () => {
      try {
        await initialize();
      } catch (error) {
        console.error('Auth initialization failed:', error);
      } finally {
        setIsInitialized(true);
      }
    };

    if (!isInitialized) {
      initAuth();
    }
  }, [initialize, isInitialized]);

  useEffect(() => {
    // Only check after initialization is complete
    if (!isInitialized) return;

    // If not authenticated and trying to access protected route
    if (!isAuthenticated && !isPublicRoute) {
      // Store the attempted URL to redirect back after login
      const redirectUrl = pathname ? `?redirect=${encodeURIComponent(pathname)}` : '';
      router.push(`/auth/login${redirectUrl}`);
    }

    // If authenticated and trying to access auth routes
    if (isAuthenticated && pathname?.startsWith('/auth')) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isPublicRoute, pathname, router, isInitialized]);

  // Show loading screen while initializing or loading
  if (!isInitialized || isLoading) {
    return <LoadingSpinner />;
  }

  // If not authenticated and not on a public route, show loading
  // (will redirect via useEffect above)
  if (!isAuthenticated && !isPublicRoute) {
    return <LoadingSpinner />;
  }

  // Render children if authenticated or on public route
  return <>{children}</>;
}