'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const checkAuth = async () => {
      try {
        const { useAuthStore } = await import('@/lib/stores/auth.store');
        const auth = useAuthStore.getState().isAuthenticated;
        
        if (auth) {
          router.push('/dashboard');
        }
      } catch (error) {
        console.error('Error checking auth:', error);
      }
    };
    
    checkAuth();
  }, [router]);

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="w-full max-w-md px-6 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-1">FlashFlow</h1>
          <p className="text-sm text-slate-400">Master anything with AI-powered flashcards</p>
        </div>

        <div className="rounded-lg border border-slate-700 bg-slate-800 p-8">
          {children}
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500">
            By continuing, you agree to our{' '}
            <a href="/terms" className="text-blue-400 hover:underline">Terms</a>
            {' and '}
            <a href="/privacy" className="text-blue-400 hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
}