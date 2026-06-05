'use client';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { Citation } from '@/store/chatStore';

interface Props { citations: Citation[]; }

export function SourceCards({ citations }: Props) {
  if (!citations?.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-4 ml-10"
    >
      <p className="text-xs text-gray-600 mb-2 font-medium">Sources</p>
      <div className="flex gap-2 flex-wrap">
        {citations.map((c) => (
          <a
            key={c.index}
            href={c.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-1.5 bg-white/3 border border-white/8 hover:border-white/15 hover:bg-white/5 rounded-lg px-2.5 py-1.5 transition-all max-w-[200px]"
          >
            {c.favicon && (
              <img src={c.favicon} alt="" className="w-3.5 h-3.5 rounded-sm shrink-0" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            )}
            <span className="text-xs text-gray-400 group-hover:text-gray-300 truncate transition-colors">
              {c.domain || c.title}
            </span>
            <span className="text-xs text-gray-700 shrink-0">[{c.index}]</span>
            <ExternalLink className="w-2.5 h-2.5 text-gray-700 group-hover:text-gray-500 shrink-0" />
          </a>
        ))}
      </div>
    </motion.div>
  );
}
