'use client';
import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { ChatInput } from '@/components/chat/ChatInput';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { SourceCards } from '@/components/chat/SourceCards';
import { StatusIndicator } from '@/components/chat/StatusIndicator';
import api from '@/services/api';
import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Share2, Download } from 'lucide-react';
import { useState } from 'react';

export default function ConversationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { isAuthenticated } = useAuthStore();
  const { messages, setMessages, setActiveConversation, isStreaming, statusText, pendingSources } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState('Conversation');
  const [shareUrl, setShareUrl] = useState('');
  const [showShareToast, setShowShareToast] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    loadConversation();
  }, [id, isAuthenticated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversation = async () => {
    try {
      const { data } = await api.get(`/api/chat/${id}`);
      setActiveConversation(id);
      setMessages(data.messages || []);
      setTitle(data.title || 'Conversation');
    } catch {
      router.push('/chat');
    }
  };

  const handleShare = async () => {
    try {
      const { data } = await api.post('/api/chat/share', { conversation_id: id });
      const url = `${window.location.origin}/shared/${data.share_id}`;
      setShareUrl(url);
      await navigator.clipboard.writeText(url);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 3000);
    } catch {}
  };

  const handleExport = async (format: string) => {
    try {
      const res = await api.post(`/api/export/${format}`, { conversation_id: id }, { responseType: 'blob' });
      const ext = format === 'json' ? 'json' : format === 'markdown' ? 'md' : 'txt';
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `chat.${ext}`; a.click();
      URL.revokeObjectURL(url);
    } catch {}
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-medium text-gray-300 truncate max-w-sm">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {showShareToast && (
            <span className="text-xs text-green-400 bg-green-400/10 border border-green-400/20 px-2 py-1 rounded">Link copied!</span>
          )}
          <button onClick={handleShare} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-all">
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
          <div className="relative group">
            <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-all">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <div className="absolute right-0 top-full mt-1 bg-[#16161f] border border-white/10 rounded-lg overflow-hidden opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all z-50 w-32">
              {['markdown', 'json', 'txt'].map(fmt => (
                <button key={fmt} onClick={() => handleExport(fmt)}
                  className="w-full text-left px-3 py-2 text-xs text-gray-400 hover:text-white hover:bg-white/5 transition-colors uppercase tracking-wide">
                  .{fmt === 'markdown' ? 'md' : fmt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
          <AnimatePresence mode="popLayout">
            {messages.map((msg) => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && <SourceCards citations={msg.citations} />}
                {msg.role === 'assistant' && msg.isStreaming && pendingSources.length > 0 && <SourceCards citations={pendingSources} />}
                <MessageBubble message={msg} />
              </motion.div>
            ))}
          </AnimatePresence>
          {isStreaming && statusText && <StatusIndicator text={statusText} />}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-white/5 bg-[var(--background)]/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <ChatInput />
        </div>
      </div>
    </div>
  );
}
