'use client';
import { useCallback } from 'react';
import Cookies from 'js-cookie';
import { useChatStore } from '@/store/chatStore';
import { API_URL } from '@/services/api';

function genId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function useChat() {
  const {
    addMessage, updateStreamingMessage, finalizeStreamingMessage,
    setStreaming, setStreamingMessageId, setPendingSources,
    setStatusText, setActiveConversation, addConversation, conversations,
  } = useChatStore();

  const sendMessage = useCallback(
    async (content: string, mode: string = 'search', conversationId?: string | null, model?: string) => {
      if (!content.trim()) return;

      const userMsgId = genId();
      addMessage({ id: userMsgId, role: 'user', content, created_at: new Date().toISOString() });

      const assistantMsgId = genId();
      addMessage({ id: assistantMsgId, role: 'assistant', content: '', isStreaming: true, citations: [], created_at: new Date().toISOString() });

      setStreaming(true);
      setStreamingMessageId(assistantMsgId);
      setStatusText('Thinking...');

      try {
        const token = Cookies.get('access_token');
        const response = await fetch(`${API_URL}/api/chat/stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ content, mode, conversation_id: conversationId || null, model: model || null }),
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fullContent = '';
        let sources: any[] = [];

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const dataStr = line.slice(6).trim();
            if (!dataStr) continue;
            try {
              const data = JSON.parse(dataStr);
              switch (data.type) {
                case 'conversation_id':
                  setActiveConversation(data.conversation_id);
                  if (!conversationId && !conversations.find((c: any) => c.id === data.conversation_id)) {
                    addConversation({
                      id: data.conversation_id, title: content.slice(0, 60), mode,
                      is_pinned: false, is_archived: false, is_favorite: false,
                      message_count: 0, updated_at: new Date().toISOString(), created_at: new Date().toISOString(),
                    });
                  }
                  break;
                case 'status':
                  setStatusText(data.content);
                  break;
                case 'sources':
                  sources = data.sources;
                  setPendingSources(data.sources);
                  break;
                case 'token':
                  fullContent += data.content;
                  updateStreamingMessage(assistantMsgId, fullContent);
                  break;
                case 'done':
                  useChatStore.setState(s => ({
                    messages: s.messages.map(m =>
                      m.id === assistantMsgId ? { ...m, citations: sources, isStreaming: false } : m
                    )
                  }));
                  break;
                case 'error':
                  updateStreamingMessage(assistantMsgId, `⚠️ Error: ${data.content}`);
                  break;
              }
            } catch {}
          }
        }
      } catch (error: any) {
        updateStreamingMessage(assistantMsgId, `⚠️ Connection failed: ${error.message}`);
      } finally {
        finalizeStreamingMessage(assistantMsgId);
        setStreaming(false);
        setStreamingMessageId(null);
        setStatusText('');
      }
    },
    [addMessage, updateStreamingMessage, finalizeStreamingMessage, setStreaming,
     setStreamingMessageId, setPendingSources, setStatusText, setActiveConversation,
     addConversation, conversations]
  );

  return { sendMessage };
}
