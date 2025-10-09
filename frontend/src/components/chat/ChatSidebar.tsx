/**
 * Chat Sidebar Component
 * Displays list of chat sessions with search and management
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  MessageSquare, 
  FileText, 
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  useChatSessions, 
  useCreateChatSession, 
  useDeleteChatSession 
} from '@/lib/hooks/useChat';
import { useChatStore } from '@/lib/stores/chat.store';
import { cn } from '@/lib/utils';
import type { ChatSession } from '@/lib/types/chat.types';

// ============================================================================
// Session Item Component
// ============================================================================

interface SessionItemProps {
  session: ChatSession;
  isActive: boolean;
  onSelect: () => void;
  onDelete: (e: React.MouseEvent) => void;
}

function SessionItem({ session, isActive, onSelect, onDelete }: SessionItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={cn(
        'group relative rounded-lg p-3 cursor-pointer transition-all',
        'border border-transparent hover:border-primary/20',
        isActive
          ? 'bg-gradient-to-r from-primary/10 to-primary/5 border-primary/30'
          : 'hover:bg-accent/50'
      )}
      onClick={onSelect}
    >
      {/* Session Content */}
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className={cn(
            'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center',
            'transition-all duration-200',
            isActive
              ? 'bg-primary/20 text-primary'
              : 'bg-muted text-muted-foreground'
          )}
        >
          {session.has_document ? (
            <FileText className="w-4 h-4" />
          ) : (
            <MessageSquare className="w-4 h-4" />
          )}
        </div>

        {/* Text Content */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium truncate">
            {session.title}
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            {session.message_count} message{session.message_count !== 1 ? 's' : ''}
            {session.time_ago && ` • ${session.time_ago}`}
          </p>
        </div>

        {/* Delete Button */}
        <AnimatePresence>
          {isHovered && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              onClick={onDelete}
              className={cn(
                'flex-shrink-0 w-7 h-7 rounded-md',
                'flex items-center justify-center',
                'hover:bg-destructive/20 hover:text-destructive',
                'transition-colors'
              )}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Document Indicator */}
      {session.document_name && (
        <div className="mt-2 text-xs text-muted-foreground truncate">
          📄 {session.document_name}
        </div>
      )}
    </motion.div>
  );
}

// ============================================================================
// Main Sidebar Component
// ============================================================================

export function ChatSidebar() {
  const [searchQuery, setSearchQuery] = useState('');
  
  const { currentSessionId, sidebarCollapsed, setCurrentSession, toggleSidebar } = useChatStore();
  const { data, isLoading } = useChatSessions({ search: searchQuery });
  const { mutate: createSession, isLoading: isCreating } = useCreateChatSession();
  const { mutate: deleteSession } = useDeleteChatSession();

  const sessions = data?.sessions || [];

  // ============================================================================
  // Handlers
  // ============================================================================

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

  // ============================================================================
  // Collapsed View
  // ============================================================================

  if (sidebarCollapsed) {
    return (
      <motion.aside
        initial={false}
        animate={{ width: 80 }}
        className="h-full bg-background border-r border-border flex flex-col"
      >
        {/* Expand Button */}
        <div className="p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="w-full"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* New Chat Button */}
        <div className="p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNewChat}
            disabled={isCreating}
            className="w-full"
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>

        {/* Session Icons */}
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
                {session.has_document ? (
                  <FileText className="w-4 h-4" />
                ) : (
                  <MessageSquare className="w-4 h-4" />
                )}
              </Button>
            ))}
          </div>
        </ScrollArea>
      </motion.aside>
    );
  }

  // ============================================================================
  // Expanded View
  // ============================================================================

  return (
    <motion.aside
      initial={false}
      animate={{ width: 320 }}
      className="h-full bg-background border-r border-border flex flex-col"
    >
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Chats</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </div>

        {/* New Chat Button */}
        <Button
          onClick={handleNewChat}
          disabled={isCreating}
          className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Session List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {isLoading ? (
            // Loading Skeleton
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 rounded-lg bg-muted/50 animate-pulse"
                />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            // Empty State
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No chats yet</p>
              <p className="text-xs mt-1">Start a new conversation</p>
            </div>
          ) : (
            // Session List
            <AnimatePresence mode="popLayout">
              {sessions.map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  isActive={currentSessionId === session.id}
                  onSelect={() => handleSelectSession(session.id)}
                  onDelete={(e) => handleDeleteSession(session.id, e)}
                />
              ))}
            </AnimatePresence>
          )}
        </div>
      </ScrollArea>

      {/* Footer Stats */}
      {data?.stats && (
        <div className="p-4 border-t border-border">
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Total Sessions:</span>
              <span className="font-medium">{data.stats.total_sessions}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Messages:</span>
              <span className="font-medium">{data.stats.total_messages}</span>
            </div>
          </div>
        </div>
      )}
    </motion.aside>
  );
}