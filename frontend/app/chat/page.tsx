'use client';
import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { ChatInput } from '@/components/chat/ChatInput';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { StatusIndicator } from '@/components/chat/StatusIndicator';
import { SourceCards } from '@/components/chat/SourceCards';
import { WelcomeScreen } from '@/components/chat/WelcomeScreen';
import { Zap } from 'lucide-react';

export default function ChatPage() {
  const { messages, isStreaming, statusText, pendingSources, activeConversationId } = useChatStore();
  const { user } = useAuthStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const hasMessages = messages.length > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-medium text-gray-300">
            {activeConversationId ? 'Conversation' : 'New Chat'}
          </span>
        </div>
        <div className="text-xs text-gray-600">
          {user?.ai_model || 'llama-3.3-70b-versatile'}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6">
          {!hasMessages ? (
            <WelcomeScreen />
          ) : (
            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {messages.map((msg, i) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Show source cards before the assistant response */}
                    {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                      <SourceCards citations={msg.citations} />
                    )}
                    {/* Show pending sources for streaming message */}
                    {msg.role === 'assistant' && msg.isStreaming && pendingSources.length > 0 && (
                      <SourceCards citations={pendingSources} />
                    )}
                    <MessageBubble message={msg} />
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Status indicator while searching */}
              {isStreaming && statusText && (
                <StatusIndicator text={statusText} />
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Chat input */}
      <div className="shrink-0 border-t border-white/5 bg-[var(--background)]/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <ChatInput />
        </div>
      </div>
    </div>
  );
}
