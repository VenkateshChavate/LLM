export interface User {
  id: string;
  email: string;
  full_name?: string;
  username?: string;
  avatar_url?: string;
  role: string;
  ai_model: string;
  theme: string;
  memory_enabled: boolean;
  created_at?: string;
}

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
  conversation_id?: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  isStreaming?: boolean;
  model?: string;
  created_at?: string;
}

export interface Conversation {
  id: string;
  user_id?: string;
  title: string;
  mode: string;
  is_public?: boolean;
  share_id?: string;
  is_pinned: boolean;
  is_archived: boolean;
  is_favorite: boolean;
  folder?: string;
  message_count: number;
  created_at: string;
  updated_at: string;
  messages?: Message[];
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  domain?: string;
  favicon?: string;
  score?: number;
}
