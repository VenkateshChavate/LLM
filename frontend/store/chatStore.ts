/**
 * Chat Store (Zustand)
 * Manages conversations and messages state
 */
import { create } from 'zustand';

export interface Citation {
  index: number;
  title: string;
  url: string;
  snippet: string;
  favicon?: string;
  domain?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  isStreaming?: boolean;
  created_at?: string;
}

export interface Conversation {
  id: string;
  title: string;
  mode: string;
  is_pinned: boolean;
  is_archived: boolean;
  is_favorite: boolean;
  message_count: number;
  updated_at: string;
  created_at: string;
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  isStreaming: boolean;
  streamingMessageId: string | null;
  pendingSources: Citation[];
  statusText: string;
  sidebarOpen: boolean;

  setConversations: (convs: Conversation[]) => void;
  addConversation: (conv: Conversation) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (msgs: Message[]) => void;
  addMessage: (msg: Message) => void;
  updateStreamingMessage: (id: string, content: string) => void;
  finalizeStreamingMessage: (id: string) => void;
  setStreaming: (v: boolean) => void;
  setStreamingMessageId: (id: string | null) => void;
  setPendingSources: (sources: Citation[]) => void;
  setStatusText: (text: string) => void;
  setSidebarOpen: (v: boolean) => void;
  removeConversation: (id: string) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  isStreaming: false,
  streamingMessageId: null,
  pendingSources: [],
  statusText: '',
  sidebarOpen: true,

  setConversations: (conversations) => set({ conversations }),
  addConversation: (conv) =>
    set((s) => ({ conversations: [conv, ...s.conversations] })),
  setActiveConversation: (id) => set({ activeConversationId: id }),
  setMessages: (messages) => set({ messages }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  updateStreamingMessage: (id, content) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, content } : m
      ),
    })),
  finalizeStreamingMessage: (id) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, isStreaming: false } : m
      ),
    })),
  setStreaming: (isStreaming) => set({ isStreaming }),
  setStreamingMessageId: (streamingMessageId) => set({ streamingMessageId }),
  setPendingSources: (pendingSources) => set({ pendingSources }),
  setStatusText: (statusText) => set({ statusText }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  removeConversation: (id) =>
    set((s) => ({ conversations: s.conversations.filter((c) => c.id !== id) })),
  updateConversation: (id, updates) =>
    set((s) => ({
      conversations: s.conversations.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),
  clearChat: () =>
    set({ messages: [], activeConversationId: null, pendingSources: [], statusText: '' }),
}));
