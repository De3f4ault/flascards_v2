'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useCreateChatSession } from '@/lib/hooks/usechats';

export default function NewChatPage() {
  const router = useRouter();
  const { mutate: createSession, isLoading } = useCreateChatSession();

  useEffect(() => {
    createSession(
      { title: 'New Chat' },
      {
        onSuccess: (data) => {
          router.push(`/dashboard/chat/${data.session.id}`);
        },
        onError: (error: any) => {
          alert(error.response?.data?.message || 'Failed to create chat');
          router.push('/dashboard');
        },
      }
    );
  }, [createSession, router]);

  return (
    <div className="flex items-center justify-center h-screen bg-slate-900">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
        <p className="text-white text-lg">Creating new chat...</p>
      </div>
    </div>
  );
}