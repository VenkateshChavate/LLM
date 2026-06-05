'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Lock } from 'lucide-react';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { SourceCards } from '@/components/chat/SourceCards';
import api from '@/services/api';

export default function SharedChatPage() {
  const params = useParams();
  const shareId = params.share_id as string;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/api/shared/${shareId}`);
        setData(res.data);
      } catch {
        setError('Conversation not found or no longer shared.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [shareId]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <nav className="border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white">PerplexityClone</span>
          <span className="text-gray-600 text-sm ml-2">/ Shared Conversation</span>
        </div>
        <Link href="/auth/login" className="text-sm bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg transition-colors">
          Try it yourself
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="flex gap-1">
              {[0,1,2].map(i => (
                <span key={i} className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: `${i*150}ms` }} />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="text-center py-20">
            <Lock className="w-10 h-10 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">{error}</p>
            <Link href="/" className="text-violet-400 text-sm mt-4 inline-block">Go home</Link>
          </div>
        )}

        {data && (
          <>
            <h1 className="text-xl font-bold text-white mb-6">{data.title}</h1>
            <div className="space-y-6">
              <AnimatePresence>
                {(data.messages || []).map((msg: any) => (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    {msg.role === 'assistant' && msg.citations?.length > 0 && <SourceCards citations={msg.citations} />}
                    <MessageBubble message={msg} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="mt-12 text-center">
              <p className="text-gray-500 text-sm mb-4">Continue this research with your own account</p>
              <Link href="/auth/register" className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">
                Get started free
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
