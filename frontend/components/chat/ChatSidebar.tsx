'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, MessageSquare, Pin, Archive, Trash2, Edit2,
  LogOut, Settings, ChevronLeft, ChevronRight, Zap, Search, User,
} from 'lucide-react';
import { useChatStore, Conversation } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import api from '@/services/api';
import { formatDistanceToNow } from 'date-fns';

export function ChatSidebar() {
  const router = useRouter();
  const { conversations, setConversations, activeConversationId, setActiveConversation,
    setMessages, clearChat, sidebarOpen, setSidebarOpen, removeConversation } = useChatStore();
  const { user, clearAuth } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/api/chat/history?limit=50');
      setConversations(data.conversations);
    } catch (e) { /* ignore */ }
  };

  const handleNewChat = () => {
    clearChat();
    router.push('/chat');
  };

  const handleSelectConversation = async (conv: Conversation) => {
    setActiveConversation(conv.id);
    try {
      const { data } = await api.get(`/api/chat/${conv.id}`);
      setMessages(data.messages || []);
    } catch (e) { /* ignore */ }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await api.delete(`/api/chat/${id}`);
    removeConversation(id);
    if (activeConversationId === id) clearChat();
  };

  const handleRename = async (id: string) => {
    if (!renameValue.trim()) return;
    await api.put(`/api/chat/${id}`, { title: renameValue });
    useChatStore.getState().updateConversation(id, { title: renameValue });
    setRenamingId(null);
  };

  const handleLogout = () => {
    clearAuth();
    router.push('/');
  };

  const filteredConvs = conversations.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!sidebarOpen) {
    return (
      <div className="w-12 h-full border-r border-white/5 flex flex-col items-center py-4 gap-3">
        <button onClick={() => setSidebarOpen(true)} className="text-gray-500 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors">
          <ChevronRight className="w-4 h-4" />
        </button>
        <button onClick={handleNewChat} className="text-gray-500 hover:text-violet-400 p-2 rounded-lg hover:bg-white/5 transition-colors">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: 260 }}
      className="h-full border-r border-white/5 flex flex-col bg-[var(--surface)] shrink-0"
      style={{ width: 260 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-white">PerplexityClone</span>
        </div>
        <button onClick={() => setSidebarOpen(false)} className="text-gray-600 hover:text-gray-400 p-1 rounded transition-colors">
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* New chat button */}
      <div className="px-3 pt-3">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center gap-2 bg-violet-600/15 hover:bg-violet-600/25 border border-violet-500/20 text-violet-300 text-sm px-3 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New chat
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pt-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            className="w-full bg-white/5 border border-white/5 rounded-lg pl-7 pr-3 py-1.5 text-xs text-gray-400 placeholder:text-gray-600 focus:outline-none focus:border-violet-500/30 transition-colors"
          />
        </div>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto px-2 pt-2 pb-2">
        {filteredConvs.length === 0 ? (
          <div className="text-center text-gray-600 text-xs py-8">No conversations yet</div>
        ) : (
          <div className="space-y-0.5">
            {filteredConvs.map(conv => (
              <div
                key={conv.id}
                onClick={() => handleSelectConversation(conv)}
                className={`group flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                  activeConversationId === conv.id
                    ? 'bg-violet-600/15 border border-violet-500/20 text-white'
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-300'
                }`}
              >
                {conv.is_pinned && <Pin className="w-3 h-3 text-violet-400 shrink-0" />}
                <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-60" />
                {renamingId === conv.id ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={e => setRenameValue(e.target.value)}
                    onBlur={() => handleRename(conv.id)}
                    onKeyDown={e => e.key === 'Enter' && handleRename(conv.id)}
                    onClick={e => e.stopPropagation()}
                    className="flex-1 bg-transparent border-b border-violet-500 text-white text-xs focus:outline-none min-w-0"
                  />
                ) : (
                  <span className="flex-1 truncate text-xs">{conv.title}</span>
                )}
                <div className="hidden group-hover:flex items-center gap-1 shrink-0">
                  <button
                    onClick={e => { e.stopPropagation(); setRenamingId(conv.id); setRenameValue(conv.title); }}
                    className="p-0.5 text-gray-600 hover:text-gray-300 transition-colors"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={e => handleDelete(e, conv.id)}
                    className="p-0.5 text-gray-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User footer */}
      <div className="border-t border-white/5 px-3 py-3 space-y-1">
        <button
          onClick={() => router.push('/profile')}
          className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-gray-400 hover:text-gray-300 hover:bg-white/5 transition-colors text-xs"
        >
          <div className="w-6 h-6 rounded-full bg-violet-500/20 flex items-center justify-center shrink-0">
            <User className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <span className="truncate flex-1">{user?.full_name || user?.email}</span>
          <Settings className="w-3.5 h-3.5 shrink-0" />
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-400/5 transition-colors text-xs"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </motion.div>
  );
}
