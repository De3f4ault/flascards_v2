'use client';

import { useState } from 'react';
import { Plus, Search, MessageSquare, FileText, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useChatSessions, useCreateChatSession, useDeleteChatSession } from '@/lib/hooks/usechats';
import { useChatStore } from '@/lib/stores/chat.store';
import type { ChatSession } from '@/lib/types/chat.types';

interface SessionItemProps {
  session: ChatSession;
  isActive: boolean;
  onSelect: () => void;
  onDelete: (e: React.MouseEvent) => void;
}

function SessionItem({ session, isActive, onSelect, onDelete }: SessionItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`p-3 rounded cursor-pointer border transition-colors ${
        isActive
          ? 'bg-slate-800 border-blue-600'
          : 'border-slate-700 hover:bg-slate-800'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded flex items-center justify-center ${
          isActive ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'
        }`}>
          {session.has_document ? <FileText className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium truncate text-white">{session.title}</h4>
          <p className="text-xs text-slate-400 mt-1">
            {session.message_count} message{session.message_count !== 1 ? 's' : ''}
            {session.time_ago && ` • ${session.time_ago}`}
          </p>
        </div>

        {isHovered && (
          <button
            onClick={onDelete}
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-red-600 hover:text-white text-slate-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {session.document_name && (
        <div className="mt-2 text-xs text-slate-400 truncate">📄 {session.document_name}</div>
      )}
    </div>
  );
}

export function ChatSidebar() {
  const [searchQuery, setSearchQuery] = useState('');
  
  const { currentSessionId, sidebarCollapsed, setCurrentSession, toggleSidebar } = useChatStore();
  const { data, isLoading } = useChatSessions({ search: searchQuery });
  const { mutate: createSession, isLoading: isCreating } = useCreateChatSession();
  const { mutate: deleteSession } = useDeleteChatSession();

  const sessions = data?.sessions || [];

  const handleNewChat = () => {
    createSession({ title: 'New Chat' });
  };

  const handleSelectSession = (sessionId: number) => {
    setCurrentSession(sessionId);
  };

  const handleDeleteSession = (sessionId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this chat session? This cannot be undone.')) {
      deleteSession(sessionId);
    }
  };

  if (sidebarCollapsed) {
    return (
      <aside className="h-full w-20 bg-slate-900 border-r border-slate-700 flex flex-col">
        <div className="p-4">
          <Button variant="ghost" size="icon" onClick={toggleSidebar} className="w-full">
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
        <div className="p-4">
          <Button variant="ghost" size="icon" onClick={handleNewChat} disabled={isCreating} className="w-full">
            <Plus className="w-5 h-5" />
          </Button>
        </div>
        <ScrollArea className="flex-1 px-2">
          <div className="space-y-2">
            {sessions.slice(0, 5).map((session) => (
              <Button
                key={session.id}
                variant={currentSessionId === session.id ? 'default' : 'ghost'}
                size="icon"
                onClick={() => handleSelectSession(session.id)}
                className="w-full"
              >
                {session.has_document ? <FileText className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
              </Button>
            ))}
          </div>
        </ScrollArea>
      </aside>
    );
  }

  return (
    <aside className="h-full w-80 bg-slate-900 border-r border-slate-700 flex flex-col">
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Chats</h2>
          <Button variant="ghost" size="icon" onClick={toggleSidebar}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </div>
        <Button onClick={handleNewChat} disabled={isCreating} className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>

      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No chats yet</p>
              <p className="text-xs mt-1">Start a new conversation</p>
            </div>
          ) : (
            sessions.map((session) => (
              <SessionItem
                key={session.id}
                session={session}
                isActive={currentSessionId === session.id}
                onSelect={() => handleSelectSession(session.id)}
                onDelete={(e) => handleDeleteSession(session.id, e)}
              />
            ))
          )}
        </div>
      </ScrollArea>

      {data?.stats && (
        <div className="p-4 border-t border-slate-700">
          <div className="text-xs text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Total Sessions:</span>
              <span className="font-medium text-white">{data.stats.total_sessions}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Messages:</span>
              <span className="font-medium text-white">{data.stats.total_messages}</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}