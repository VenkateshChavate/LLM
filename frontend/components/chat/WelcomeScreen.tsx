'use client';
import { motion } from 'framer-motion';
import { Zap, Globe, Brain, Microscope } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const EXAMPLE_QUERIES = [
  { icon: Globe, q: 'What happened in AI this week?', label: 'Latest news' },
  { icon: Brain, q: 'Explain quantum computing simply', label: 'Concepts' },
  { icon: Microscope, q: 'Compare React vs Vue vs Angular in 2025', label: 'Analysis' },
  { icon: Zap, q: 'Write a Python FastAPI REST API with auth', label: 'Code' },
];

export function WelcomeScreen() {
  const { user } = useAuthStore();
  const name = user?.full_name?.split(' ')[0] || 'there';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center"
    >
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-violet-500/20 flex items-center justify-center mb-6">
        <Zap className="w-7 h-7 text-violet-400" />
      </div>

      <h1 className="text-3xl font-bold text-white mb-2">
        Hello, {name}
      </h1>
      <p className="text-gray-500 mb-10 max-w-sm text-sm leading-relaxed">
        Ask anything. I'll search the web, read the top sources, and give you a comprehensive answer with citations.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
        {EXAMPLE_QUERIES.map(({ icon: Icon, q, label }, i) => (
          <motion.button
            key={q}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            onClick={() => {
              // Trigger via store or a ref — we use a custom event
              const event = new CustomEvent('set-chat-input', { detail: q });
              window.dispatchEvent(event);
            }}
            className="glass-card text-left p-4 hover:border-violet-500/20 transition-all group"
          >
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0 group-hover:bg-violet-500/20 transition-colors">
                <Icon className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">{label}</p>
                <p className="text-sm text-gray-300 leading-snug">{q}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
