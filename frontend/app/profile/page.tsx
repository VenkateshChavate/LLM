'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, ArrowLeft, Save, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/services/api';

export default function ProfilePage() {
  const router = useRouter();
  const { user, updateUser, clearAuth } = useAuthStore();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    theme: user?.theme || 'dark',
    ai_model: user?.ai_model || 'llama-3.3-70b-versatile',
    memory_enabled: user?.memory_enabled ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/api/user/profile', form);
      updateUser(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { /* ignore */ }
    finally { setSaving(false); }
  };

  const handleClearMemory = async () => {
    await api.delete('/api/user/memory');
    alert('AI memory cleared!');
  };

  if (!user) { router.push('/auth/login'); return null; }

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-8">
      <div className="max-w-xl mx-auto">
        <button onClick={() => router.push('/chat')} className="flex items-center gap-2 text-gray-500 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to chat
        </button>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-full bg-violet-500/20 border border-violet-500/20 flex items-center justify-center">
              <User className="w-8 h-8 text-violet-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{user.full_name || 'User'}</h1>
              <p className="text-gray-500 text-sm">{user.email}</p>
              <span className="text-xs bg-violet-500/15 text-violet-400 px-2 py-0.5 rounded-full">{user.role}</span>
            </div>
          </div>

          <div className="glass-card p-6 space-y-5">
            <h2 className="text-sm font-semibold text-white mb-4">Profile Settings</h2>

            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Full name</label>
              <input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500/50" />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1.5">AI Model</label>
              <select value={form.ai_model} onChange={e => setForm(p => ({ ...p, ai_model: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500/50">
                <option value="llama-3.3-70b-versatile">LLaMA 3.3 70B Versatile</option>
                <option value="llama-3.1-8b-instant">LLaMA 3.1 8B Instant</option>
                <option value="mixtral-8x7b-32768">Mixtral 8x7B</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white">AI Memory</p>
                <p className="text-xs text-gray-500">Remember context across conversations</p>
              </div>
              <button
                onClick={() => setForm(p => ({ ...p, memory_enabled: !p.memory_enabled }))}
                className={`relative w-10 h-5.5 rounded-full transition-colors ${form.memory_enabled ? 'bg-violet-600' : 'bg-white/10'}`}
                style={{ height: 22, width: 40 }}
              >
                <span className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform ${form.memory_enabled ? 'translate-x-5' : 'translate-x-0.5'}`}
                  style={{ width: 18, height: 18, top: 2, left: form.memory_enabled ? 20 : 2 }} />
              </button>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : saved ? 'Saved!' : 'Save changes'}
              </button>
              <button onClick={handleClearMemory}
                className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 py-2 px-4 rounded-lg text-sm transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
                Clear memory
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
