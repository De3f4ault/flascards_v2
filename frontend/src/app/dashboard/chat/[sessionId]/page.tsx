'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Send, Paperclip, X, Loader2, User, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { useChatMessages, useSendChatMessage, useChatSession } from '@/lib/hooks/usechats';
import { useChatStore } from '@/lib/stores/chat.store';
import type { ChatMessage } from '@/lib/types/chat.types';

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = Number(params.sessionId);
  
  const [message, setMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: sessionData } = useChatSession(sessionId);
  const { data: messagesData, isLoading } = useChatMessages(sessionId);
  const { mutate: sendMessage, isLoading: isSending } = useSendChatMessage(sessionId);
  
  const messages = messagesData?.messages || [];

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Update current session in store
  useEffect(() => {
    useChatStore.getState().setCurrentSession(sessionId);
  }, [sessionId]);

  const handleSendMessage = () => {
    if (!message.trim() || isSending) return;

    sendMessage(
      { message: message.trim() },
      {
        onSuccess: () => {
          setMessage('');
          setSelectedImage(null);
        },
        onError: (error: any) => {
          alert(error.response?.data?.message || 'Failed to send message');
        },
      }
    );
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  return (
    <div className="flex h-screen bg-slate-900">
      <ChatSidebar />

      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-16 border-b border-slate-700 px-6 flex items-center justify-between bg-slate-900">
          <div>
            <h1 className="text-lg font-semibold text-white">
              {sessionData?.session.title || 'Chat'}
            </h1>
            {sessionData?.session.document_name && (
              <p className="text-sm text-slate-400">
                📄 {sessionData.session.document_name}
              </p>
            )}
          </div>
          <div className="text-sm text-slate-400">
            {messages.length} message{messages.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 px-6 py-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-400">
              <div className="text-center">
                <Bot className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Start a conversation</p>
                <p className="text-sm mt-2">Ask me anything!</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-w-4xl mx-auto">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Input */}
        <div className="border-t border-slate-700 p-4 bg-slate-900">
          <div className="max-w-4xl mx-auto">
            {selectedImage && (
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                <Paperclip className="w-4 h-4" />
                <span>{selectedImage.name}</span>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="ml-auto text-red-500 hover:text-red-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSending}
              >
                <Paperclip className="w-5 h-5" />
              </Button>
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                disabled={isSending}
                className="flex-1"
              />
              <Button onClick={handleSendMessage} disabled={isSending || !message.trim()}>
                {isSending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}
      <div
        className={`max-w-2xl rounded-lg px-4 py-3 ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-slate-800 text-white border border-slate-700'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        {message.image_path && (
          <img
            src={message.image_path}
            alt="Attached"
            className="mt-2 rounded max-w-sm"
          />
        )}
        <p className="text-xs mt-2 opacity-70">
          {message.formatted_timestamp}
          {message.tokens_used > 0 && ` • ${message.tokens_used} tokens`}
        </p>
        {message.has_error && (
          <p className="text-xs text-red-400 mt-1">
            Error: {message.error_message}
          </p>
        )}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
          <User className="w-5 h-5 text-white" />
        </div>
      )}
    </div>
  );
}