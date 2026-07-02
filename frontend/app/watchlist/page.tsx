'use client';

import React, { useEffect, useState } from 'react';
import { Trash2, User, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export default function WatchlistPage() {
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchWatchlist() {
      try {
        const res = await fetch(`${API_BASE}/api/watchlist`);
        const data = await res.json();
        setPlayers(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchWatchlist();
  }, []);

  const removePlayer = async (name: string) => {
    await fetch(`${API_BASE}/api/watchlist/${name}`, { method: 'DELETE' });
    setPlayers(players.filter(p => p.player_name !== name));
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-[var(--color-primary)] rounded-full animate-spin" />
      <p className="font-mono text-sm text-slate-400 uppercase tracking-widest">Loading Watchlist...</p>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-16"
    >
      <div className="text-center mb-16">
        <h1 className="text-6xl md:text-7xl font-display text-[var(--color-ink)] mb-6 tracking-tight">
          My Watchlist
        </h1>
        <p className="text-[var(--color-muted)] text-xl max-w-2xl mx-auto font-medium leading-relaxed">
          A curated tactical shortlist of the world's most promising talents, monitored via multi-agent analysis.
        </p>
      </div>

      {players.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 text-center card max-w-md mx-auto border-dashed border-2 bg-slate-50/50"
        >
          <div className="p-6 bg-white rounded-full text-slate-300 shadow-sm mb-8 border border-slate-100">
            <User size={48} />
          </div>
          <h3 className="text-2xl font-display font-bold text-slate-800 mb-3">Shortlist Empty</h3>
          <p className="text-slate-500 mb-10 text-lg px-8 leading-relaxed">
            Your tactical database is currently empty. Start scouting to identify high-value targets.
          </p>
          <button
            onClick={() => router.push('/')}
            className="btn-primary shadow-xl"
          >
            Start Scouting
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {players.map((player, i) => {
            const formattedRadarData = player.radar_json ?
              Object.entries(JSON.parse(player.radar_json)).map(([key, val]) => ({
                subject: key.charAt(0).toUpperCase() + key.slice(1),
                A: val as number
              })) : [];

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card group hover:border-emerald-500 transition-all relative overflow-hidden p-8"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16" />

                <div className="flex justify-between items-start mb-8">
                  <div className="relative z-10">
                    <h3 className="text-3xl font-display font-bold text-slate-900 mb-3 group-hover:text-[var(--color-primary)] transition-colors">
                      {player.player_name}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm ${
                        {
                          sign_immediately: 'badge-sign',
                          monitor_closely: 'badge-monitor',
                          loan_candidate: 'badge-loan',
                          not_recommended: 'badge-pass',
                        }[player.recommendation] || 'bg-slate-500'
                      }`}>
                        {player.recommendation.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => removePlayer(player.player_name)}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors bg-slate-50 rounded-lg hover:bg-red-50"
                    title="Remove from watchlist"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="h-48 w-full mb-8 opacity-70 group-hover:opacity-100 transition-all duration-500">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={formattedRadarData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 600 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar
                        name="Player"
                        dataKey="A"
                        stroke="var(--color-primary)"
                        fill="var(--color-primary)"
                        fillOpacity={0.4}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-100">
                  <button
                    onClick={() => router.push(`/report/${encodeURIComponent(player.player_name)}`)}
                    className="text-sm font-bold text-[var(--color-primary)] flex items-center gap-2 group-hover:translate-x-1 transition-transform"
                  >
                    Open Dossier <ArrowRight size={16} />
                  </button>
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">
                    UID: {player.id}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
