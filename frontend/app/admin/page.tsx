'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Users, MessageSquare, Hash, ArrowLeft, Shield } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/services/api';

export default function AdminPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/chat'); return;
    }
    const load = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get('/api/admin/stats'),
          api.get('/api/admin/users')
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data.users || []);
      } catch {} finally { setLoading(false); }
    };
    load();
  }, [isAuthenticated, user]);

  if (!isAuthenticated || user?.role !== 'admin') return null;

  const statCards = [
    { label: 'Total Users', value: stats?.users ?? '—', icon: Users, color: 'text-violet-400' },
    { label: 'Conversations', value: stats?.conversations ?? '—', icon: MessageSquare, color: 'text-cyan-400' },
    { label: 'Messages', value: stats?.messages ?? '—', icon: Hash, color: 'text-emerald-400' },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-8">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => router.push('/chat')} className="flex items-center gap-2 text-gray-500 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to chat
        </button>

        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-6 h-6 text-violet-400" />
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="flex gap-1">{[0,1,2].map(i => <span key={i} className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: `${i*150}ms` }} />)}</div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {statCards.map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-gray-500 uppercase tracking-wide">{s.label}</span>
                    <s.icon className={`w-4 h-4 ${s.color}`} />
                  </div>
                  <p className="text-3xl font-bold text-white">{s.value.toLocaleString?.() ?? s.value}</p>
                </motion.div>
              ))}
            </div>

            <div className="glass-card overflow-hidden">
              <div className="px-5 py-4 border-b border-white/5">
                <h2 className="text-sm font-semibold text-white">Recent Users</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">Email</th>
                      <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">Name</th>
                      <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">Role</th>
                      <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                        <td className="px-5 py-3 text-gray-300">{u.email}</td>
                        <td className="px-5 py-3 text-gray-400">{u.full_name || '—'}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-violet-500/15 text-violet-400' : 'bg-white/5 text-gray-500'}`}>{u.role}</span>
                        </td>
                        <td className="px-5 py-3 text-gray-500 text-xs">{u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
