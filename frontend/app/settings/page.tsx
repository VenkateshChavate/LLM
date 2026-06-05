'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Bell, Shield, Palette, Brain, Cpu } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/services/api';

const MODELS = [
  { id: 'llama-3.3-70b-versatile', name: 'LLaMA 3.3 70B', desc: 'Best quality, balanced speed' },
  { id: 'llama-3.1-8b-instant', name: 'LLaMA 3.1 8B', desc: 'Fastest responses' },
  { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', desc: 'Long context window' },
];

export default function SettingsPage() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  const [activeSection, setActiveSection] = useState('ai');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    ai_model: user?.ai_model || 'llama-3.3-70b-versatile',
    memory_enabled: user?.memory_enabled ?? true,
    theme: user?.theme || 'dark',
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/api/user/profile', settings);
      updateUser(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
    finally { setSaving(false); }
  };

  const sections = [
    { id: 'ai', label: 'AI Settings', icon: Brain },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'privacy', label: 'Privacy', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-8">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => router.push('/chat')} className="flex items-center gap-2 text-gray-500 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to chat
        </button>

        <h1 className="text-2xl font-bold text-white mb-8">Settings</h1>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-48 shrink-0 space-y-1">
            {sections.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  activeSection === s.id ? 'bg-violet-600/15 text-violet-300 border border-violet-500/20' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}>
                <s.icon className="w-4 h-4" />{s.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1">
            <motion.div key={activeSection} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 space-y-6">
              {activeSection === 'ai' && (
                <>
                  <h2 className="text-base font-semibold text-white flex items-center gap-2"><Cpu className="w-4 h-4 text-violet-400" />AI Model</h2>
                  <div className="space-y-2">
                    {MODELS.map(m => (
                      <button key={m.id} onClick={() => setSettings(p => ({ ...p, ai_model: m.id }))}
                        className={`w-full flex items-start gap-3 p-3.5 rounded-lg border transition-all text-left ${
                          settings.ai_model === m.id ? 'border-violet-500/40 bg-violet-500/10' : 'border-white/8 hover:border-white/15'
                        }`}>
                        <div className={`w-4 h-4 rounded-full border-2 mt-0.5 shrink-0 ${settings.ai_model === m.id ? 'border-violet-500 bg-violet-500' : 'border-gray-600'}`} />
                        <div>
                          <p className="text-sm text-white font-medium">{m.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{m.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between py-3 border-t border-white/5">
                    <div>
                      <p className="text-sm text-white">AI Memory</p>
                      <p className="text-xs text-gray-500 mt-0.5">Remember context across chats</p>
                    </div>
                    <button onClick={() => setSettings(p => ({ ...p, memory_enabled: !p.memory_enabled }))}
                      style={{ width: 44, height: 24, position: 'relative', borderRadius: 12, transition: 'background 0.2s', background: settings.memory_enabled ? '#7c3aed' : 'rgba(255,255,255,0.1)' }}>
                      <span style={{ position: 'absolute', top: 3, left: settings.memory_enabled ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'left 0.2s' }} />
                    </button>
                  </div>
                </>
              )}

              {activeSection === 'appearance' && (
                <>
                  <h2 className="text-base font-semibold text-white flex items-center gap-2"><Palette className="w-4 h-4 text-violet-400" />Appearance</h2>
                  <div className="space-y-3">
                    {[{ id: 'dark', label: 'Dark', desc: 'Easy on the eyes' }, { id: 'light', label: 'Light', desc: 'Bright and clean' }].map(t => (
                      <button key={t.id} onClick={() => setSettings(p => ({ ...p, theme: t.id }))}
                        className={`w-full flex items-center gap-3 p-3.5 rounded-lg border transition-all ${
                          settings.theme === t.id ? 'border-violet-500/40 bg-violet-500/10' : 'border-white/8 hover:border-white/15'
                        }`}>
                        <div className={`w-4 h-4 rounded-full border-2 shrink-0 ${settings.theme === t.id ? 'border-violet-500 bg-violet-500' : 'border-gray-600'}`} />
                        <div className="text-left">
                          <p className="text-sm text-white font-medium">{t.label}</p>
                          <p className="text-xs text-gray-500">{t.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {activeSection === 'privacy' && (
                <>
                  <h2 className="text-base font-semibold text-white flex items-center gap-2"><Shield className="w-4 h-4 text-violet-400" />Privacy & Data</h2>
                  <div className="space-y-4 text-sm text-gray-400">
                    <div className="bg-white/3 border border-white/8 rounded-lg p-4">
                      <p className="text-white font-medium mb-1">Your data is private</p>
                      <p className="text-xs">All conversations are encrypted and only accessible by you. Share links are optional and revocable.</p>
                    </div>
                    <div className="bg-white/3 border border-white/8 rounded-lg p-4">
                      <p className="text-white font-medium mb-1">Data stored on MongoDB Atlas</p>
                      <p className="text-xs">Conversations, messages, and preferences are stored securely in MongoDB Atlas with encryption at rest.</p>
                    </div>
                  </div>
                </>
              )}

              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save settings'}
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
