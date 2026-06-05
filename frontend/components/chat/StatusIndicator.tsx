'use client';
import { motion } from 'framer-motion';
import { Globe, BookOpen, Cpu } from 'lucide-react';

interface Props { text: string; }

const icons: Record<string, any> = {
  'Searching': Globe,
  'Reading': BookOpen,
  'Generating': Cpu,
};

export function StatusIndicator({ text }: Props) {
  const Icon = Object.entries(icons).find(([k]) => text.includes(k))?.[1] || Globe;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex items-center gap-2 ml-10 text-xs text-gray-500"
    >
      <div className="flex gap-1">
        <span className="w-1 h-1 rounded-full bg-violet-500/60 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-1 h-1 rounded-full bg-violet-500/60 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-1 h-1 rounded-full bg-violet-500/60 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <Icon className="w-3.5 h-3.5" />
      <span>{text}</span>
    </motion.div>
  );
}
