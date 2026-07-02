'use client';

import React, { useState, useEffect } from 'react';
import { Search, X, Scale, Users } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export default function ComparePage() {
  const [players, setPlayers] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const addPlayer = () => {
    if (!input) return;
    if (players.length >= 3) {
      alert("Comparison limit is 3 players.");
      return;
    }
    if (!players.includes(input)) {
      setPlayers([...players, input]);
    }
    setInput('');
  };

  const removePlayer = (name: string) => {
    setPlayers(players.filter(p => p !== name));
  };

  const fetchComparison = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/compare?players=${players.join('&players=')}`);
      const data = await res.json();
      setReports(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (players.length > 0) fetchComparison();
  }, [players]);

  const radarData = reports[0]?.radar_data
    ? Object.entries(reports[0].radar_data).map(([key, val]) => ({
        subject: key.charAt(0).toUpperCase() + key.slice(1),
        fullScale: 100,
      }))
    : [];

  const colors = [
    'var(--color-primary)',
    'var(--color-accent)',
    'var(--color-stats)'
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-16"
    >
      <div className="text-center mb-16">
        <h1 className="text-6xl md:text-7xl font-display text-[var(--color-ink)] mb-6 tracking-tight">
          The Comparison Lab
        </h1>
        <p className="text-[var(--color-muted)] text-xl max-w-2xl mx-auto font-medium leading-relaxed">
          Analyze critical performance la-metrics side-by-side to identify the optimal tactical fit for your squad.
        </p>
      </div>

      <div className="flex justify-center gap-4 mb-16">
        <div className="relative w-full max-w-md group">
          <div className="absolute -inset-1 bg-gradient-to-r from-slate-200 to-slate-100 rounded-full blur opacity-50 group-focus-within:from-emerald-200 group-focus-within:to-emerald-100 transition-all" />
          <div className="relative flex items-center">
            <div className="absolute left-6 text-slate-400">
              <Search size={20} />
            </div>
            <input
              className="input-premium w-full pl-14 pr-32"
              placeholder="Add a player for comparison..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
            />
            <button
              onClick={addPlayer}
              disabled={players.length >= 3}
              className="absolute right-2 top-2 bottom-2 btn-primary py-2 px-6 text-sm"
            >
              Add Player
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-16">
        <AnimatePresence>
          {players.map((p, i) => (
            <motion.span
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              key={p}
              className="flex items-center gap-3 px-5 py-2 bg-white border border-slate-200 rounded-full text-sm font-bold shadow-sm group transition-all hover:border-emerald-500"
            >
              <span className="text-slate-700">{p}</span>
              <X size={14} className="cursor-pointer text-slate-300 group-hover:text-red-500 transition-colors" onClick={() => removePlayer(p)} />
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {reports.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="card flex flex-col items-center justify-center h-[600px] relative overflow-hidden p-8"
          >
            <div className="absolute inset-0 bg-slate-50/50 -z-10" />
            <div className="absolute inset-0 blueprint-overlay opacity-50 -z-10" />
            <h3 className="text-sm font-bold mb-10 text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Scale size={18} className="text-[var(--color-accent)]" /> Multi-Player Profile
            </h3>
            <ResponsiveContainer width="100%" height="85%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                {reports.map((report, idx) => (
                  <Radar
                    key={report.player_name}
                    name={report.player_name}
                    dataKey={idx === 0 ? 'A' : `P${idx}`}
                    stroke={colors[idx % colors.length]}
                    fill={colors[idx % colors.length]}
                    fillOpacity={0.2}
                    strokeWidth={3}
                    animationBegin={idx * 200}
                    animationDuration={1500}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="card overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center gap-3 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <Users size={18} /> Tactical Matrix Comparison
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="py-5 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest sticky left-0 bg-slate-50">Key Metric</th>
                      {reports.map((r, i) => (
                        <th key={i} className="py-5 px-6 text-sm font-display font-bold text-slate-900 text-center">{r.player_name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: 'xG', key: 'xg' },
                      { label: 'xA', key: 'xa' },
                      { label: 'Prog. Passes', key: 'progressive_passes' },
                      { label: 'Pressures', key: 'pressures' },
                      { label: 'Goals', key: 'season_goals' },
                      { label: 'Assists', key: 'season_assists' },
                    ].map((stat, i) => (
                      <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                        <td className="py-4 px-6 text-sm font-medium text-slate-500 sticky left-0 bg-white group-hover:bg-slate-50">
                          {stat.label}
                        </td>
                        {reports.map((r, j) => (
                          <td key={j} className="py-4 px-6 text-lg font-mono font-black text-center text-slate-900">
                            {r[stat.key] ?? '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
