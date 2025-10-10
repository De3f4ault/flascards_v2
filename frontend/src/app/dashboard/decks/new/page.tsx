'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewDeckPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to decks page where modal can be opened
    router.push('/dashboard/decks');
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-slate-400">Redirecting...</div>
    </div>
  );
}