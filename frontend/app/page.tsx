'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Zap, Globe, Brain, Shield } from 'lucide-react';

const features = [
  { icon: Globe, title: 'Real-Time Web Search', desc: 'Searches the web in real-time and synthesizes information from top sources' },
  { icon: Brain, title: 'AI-Powered Research', desc: 'Deep research mode reads and analyzes multiple sources for comprehensive answers' },
  { icon: Zap, title: 'Instant Streaming', desc: 'Token-by-token streaming for instant responses with live citation grounding' },
  { icon: Shield, title: 'Private & Secure', desc: 'Your conversations are private. Full end-to-end encrypted with JWT authentication' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white text-lg">PerplexityClone</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="text-sm text-gray-400 hover:text-white transition-colors px-4 py-2">
            Sign in
          </Link>
          <Link href="/auth/register" className="text-sm bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg transition-colors">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium px-3 py-1.5 rounded-full mb-8">
            <Zap className="w-3 h-3" />
            Powered by Groq LLaMA 3.3 70B + Real-Time Web Search
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
            The AI That<br />
            <span className="gradient-text">Searches & Thinks</span>
          </h1>

          <p className="text-gray-400 text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            Ask anything. Get comprehensive, cited answers backed by real-time web search.
            Like Perplexity AI + ChatGPT — but yours to run.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
            <Link
              href="/auth/register"
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-8 py-3.5 rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-violet-500/25 text-base"
            >
              Start for free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/auth/login"
              className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white px-8 py-3.5 rounded-xl font-medium transition-all text-base"
            >
              Sign in
            </Link>
          </div>
        </motion.div>

        {/* Feature grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-24 max-w-5xl w-full"
        >
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="glass-card p-5 hover:border-violet-500/20 transition-all"
            >
              <div className="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center mb-3">
                <f.icon className="w-4.5 h-4.5 text-violet-400" style={{ width: 18, height: 18 }} />
              </div>
              <h3 className="font-semibold text-white text-sm mb-1.5">{f.title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Demo preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 max-w-3xl w-full glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
            <span className="text-gray-600 text-xs ml-2">AI Research Assistant</span>
          </div>
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-violet-500/20 flex items-center justify-center shrink-0 text-xs text-violet-400 font-bold">U</div>
              <div className="bg-white/5 rounded-lg px-4 py-2.5 text-sm text-gray-300 max-w-sm">
                What are the latest developments in quantum computing in 2025?
              </div>
            </div>
            <div className="flex gap-3 ml-4">
              <div className="w-7 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <div className="flex-1">
                <div className="flex gap-2 mb-2 flex-wrap">
                  {['arxiv.org', 'nature.com', 'ibm.com'].map(d => (
                    <span key={d} className="text-xs bg-violet-500/10 border border-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">{d}</span>
                  ))}
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Quantum computing saw remarkable advances in 2025, with IBM achieving <span className="text-violet-300">[1]</span> a 1000-qubit processor milestone while Google's Willow chip demonstrated exponential error reduction...
                  <span className="stream-cursor" />
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 text-center py-6 text-gray-600 text-sm border-t border-white/5">
        © 2025 PerplexityClone. Built with Next.js 15 + FastAPI + MongoDB Atlas
      </footer>
    </div>
  );
}
