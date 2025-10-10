'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { useChatSessions, useCreateChatSession } from '@/lib/hooks/usechats';

export default function ChatLandingPage() {
  const router = useRouter();
  const { data, isLoading } = useChatSessions();
  const { mutate: createSession, isLoading: isCreating } = useCreateChatSession();

  const sessions = data?.sessions || [];

  // If user has sessions, redirect to most recent one
  useEffect(() => {
    if (!isLoading && sessions.length > 0) {
      router.push(`/dashboard/chat/${sessions[0].id}`);
    }
  }, [isLoading, sessions, router]);

  const handleCreateNewChat = () => {
    createSession(
      { title: 'New Chat' },
      {
        onSuccess: (data) => {
          router.push(`/dashboard/chat/${data.session.id}`);
        },
        onError: (error: any) => {
          alert(error.response?.data?.message || 'Failed to create chat');
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-slate-900">
        <ChatSidebar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  // No sessions - show welcome screen
  return (
    <div className="flex h-screen bg-slate-900">
      <ChatSidebar />
      
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <MessageSquare className="w-10 h-10 text-blue-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-white mb-4">
            Start a New Conversation
          </h1>
          
          <p className="text-slate-400 mb-8">
            Chat with AI to get answers, generate flashcards, or discuss documents.
          </p>
          
          <Button
            onClick={handleCreateNewChat}
            disabled={isCreating}
            className="px-8 py-3 text-lg"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 mr-2" />
                New Chat
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}