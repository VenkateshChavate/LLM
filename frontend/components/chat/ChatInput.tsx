'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import { Send, Globe, Microscope, MessageCircle, Square, Paperclip } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';

const MODES = [
  { id: 'search', label: 'Search', icon: Globe, desc: 'Web search + AI' },
  { id: 'research', label: 'Research', icon: Microscope, desc: 'Deep research mode' },
  { id: 'chat', label: 'Chat', icon: MessageCircle, desc: 'AI only, no search' },
];

export function ChatInput() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('search');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { sendMessage } = useChat();
  const { isStreaming, activeConversationId, messages } = useChatStore();
  const { user } = useAuthStore();

  // Listen for suggestion clicks from WelcomeScreen
  useEffect(() => {
    const handler = (e: CustomEvent) => {
      setInput(e.detail);
      textareaRef.current?.focus();
    };
    window.addEventListener('set-chat-input', handler as EventListener);
    return () => window.removeEventListener('set-chat-input', handler as EventListener);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!input.trim() || isStreaming) return;
    const msg = input;
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    await sendMessage(msg, mode, activeConversationId, user?.ai_model);
  }, [input, isStreaming, mode, activeConversationId, sendMessage, user]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const t = e.target;
    t.style.height = 'auto';
    t.style.height = Math.min(t.scrollHeight, 200) + 'px';
  };

  const hasMessages = messages.length > 0;

  const SUGGESTIONS = [
    'What is quantum entanglement?',
    'Latest AI news today',
    'How does RAG architecture work?',
    'Compare GPT-4 vs Claude 3',
  ];

  return (
    <div className="space-y-3">
      {!hasMessages && (
        <div className="flex flex-wrap gap-2 justify-center">
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => { setInput(s); textareaRef.current?.focus(); }}
              className="text-xs text-gray-500 hover:text-gray-300 bg-white/3 hover:bg-white/6 border border-white/8 px-3 py-1.5 rounded-full transition-all">
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1 bg-white/3 border border-white/8 rounded-full p-0.5 w-fit mx-auto">
        {MODES.map(m => (
          <button key={m.id} onClick={() => setMode(m.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${mode === m.id ? 'bg-violet-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}>
            <m.icon className="w-3 h-3" />{m.label}
          </button>
        ))}
      </div>

      <div className="glass-card flex items-end gap-3 p-3 focus-within:border-violet-500/30 transition-colors">
        <button className="text-gray-600 hover:text-gray-400 p-1.5 rounded-lg hover:bg-white/5 transition-colors self-end mb-0.5">
          <Paperclip className="w-4 h-4" />
        </button>
        <textarea ref={textareaRef} value={input} onChange={handleTextareaChange} onKeyDown={handleKeyDown}
          placeholder={mode === 'search' ? "Ask anything — I'll search the web..." : mode === 'research' ? 'Deep research mode — ask a complex question...' : 'Chat with AI — no web search...'}
          rows={1} disabled={isStreaming}
          className="flex-1 bg-transparent text-white placeholder:text-gray-600 text-sm resize-none focus:outline-none leading-relaxed disabled:opacity-50 max-h-[200px] overflow-y-auto"
          style={{ minHeight: '24px' }} />
        <button onClick={handleSubmit} disabled={!input.trim() || isStreaming}
          className="p-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-30 disabled:cursor-not-allowed text-white transition-all hover:shadow-lg hover:shadow-violet-500/20 shrink-0 self-end">
          {isStreaming ? <Square className="w-4 h-4" /> : <Send className="w-4 h-4" />}
        </button>
      </div>

      <p className="text-center text-xs text-gray-700">AI can make mistakes. Verify important information.</p>
    </div>
  );
}
