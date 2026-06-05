'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, User, Zap } from 'lucide-react';
import { Message } from '@/store/chatStore';

interface Props { message: Message; }

// Replaces [1], [2] etc with clickable citation spans
function parseCitations(content: string) {
  return content.replace(/\[(\d+)\]/g, (_, num) =>
    `<cite-ref data-index="${num}">[${num}]</cite-ref>`
  );
}

function CitationRef({ num, onClick }: { num: number; onClick: (n: number) => void }) {
  return (
    <span
      onClick={() => onClick(num)}
      className="citation-ref"
      title={`Source ${num}`}
    >
      {num}
    </span>
  );
}

export function MessageBubble({ message }: Props) {
  const [copied, setCopied] = useState(false);
  const [highlightedCitation, setHighlightedCitation] = useState<number | null>(null);

  const isUser = message.role === 'user';
  const isStreaming = message.isStreaming;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Custom renderer to handle citation refs in markdown
  const processContent = (content: string) => {
    // We'll render the content as markdown but intercept [N] patterns
    return content;
  };

  if (isUser) {
    return (
      <div className="flex gap-3 justify-end">
        <div className="max-w-2xl">
          <div className="bg-violet-600/15 border border-violet-500/20 rounded-2xl rounded-tr-sm px-4 py-3 text-gray-200 text-sm leading-relaxed">
            {message.content}
          </div>
        </div>
        <div className="w-7 h-7 rounded-full bg-violet-500/20 flex items-center justify-center shrink-0 mt-1">
          <User className="w-3.5 h-3.5 text-violet-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <div className="w-7 h-7 rounded-full bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center shrink-0 mt-1">
        <Zap className="w-3.5 h-3.5 text-cyan-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className={`prose-ai ${isStreaming && !message.content ? 'stream-cursor' : ''}`}>
          {message.content ? (
            <div className={isStreaming ? 'stream-cursor' : ''}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Render inline code
                  code: ({ node, className, children, ...props }: any) => {
                    const isBlock = !!(props as any).inline === false;
                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  },
                  // Handle citation refs
                  p: ({ children }) => {
                    return (
                      <p>
                        {processChildren(children, message.citations || [], setHighlightedCitation)}
                      </p>
                    );
                  },
                }}
              >
                {processContent(message.content)}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>

        {/* Action bar */}
        {!isStreaming && message.content && (
          <div className="flex items-center gap-2 mt-3">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-400 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper to process children and replace [N] with CitationRef
function processChildren(children: any, citations: any[], onCitationClick: (n: number) => void): any {
  if (!children) return children;
  if (typeof children === 'string') {
    const parts = children.split(/(\[\d+\])/g);
    if (parts.length === 1) return children;
    return parts.map((part, i) => {
      const match = part.match(/^\[(\d+)\]$/);
      if (match) {
        return <CitationRef key={i} num={parseInt(match[1])} onClick={onCitationClick} />;
      }
      return part;
    });
  }
  if (Array.isArray(children)) {
    return children.map((child, i) => processChildren(child, citations, onCitationClick));
  }
  return children;
}
