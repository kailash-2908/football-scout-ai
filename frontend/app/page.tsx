'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, CheckCircle, Loader2, Clock, Target, Zap, Compass, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

const STEPS = [
  { id: 1, label: "Collecting stats from FotMob", icon: <Target size={20} />, color: 'var(--color-stats)' },
  { id: 2, label: "Analyzing highlights", icon: <Zap size={20} />, color: 'var(--color-highlights)' },
  { id: 3, label: "Running tactical analysis", icon: <Compass size={20} />, color: 'var(--color-tactics)' },
  { id: 4, label: "Generating final report", icon: <FileText size={20} />, color: 'var(--color-report)' },
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState(
    STEPS.map(s => ({ ...s, status: 'pending' as 'pending' | 'loading' | 'complete' }))
  );
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const startScouting = async () => {
    if (!query) return;

    setLoading(true);
    setError(null);
    setSteps(STEPS.map(s => ({ ...s, status: 'pending' })));

    const eventSource = new EventSource(`${API_BASE}/api/scout/stream/${encodeURIComponent(query)}`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'progress') {
        setSteps(prev => prev.map(s =>
          s.id === data.step
            ? { ...s, status: data.done ? 'complete' : 'loading' }
            : s
        ));
      } else if (data.type === 'complete') {
        eventSource.close();
        setLoading(false);
        router.push(`/report/${encodeURIComponent(query)}`);
      } else if (data.type === 'error') {
        eventSource.close();
        setError(data.message);
        setLoading(false);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      setError("Connection lost. Please try again.");
      setLoading(false);
    };
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') startScouting();
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-120px)] text-center overflow-hidden">
      {/* Tactical Blueprint Background */}
      <div className="absolute inset-0 z-0 pointer-events-none blueprint-overlay opacity-40" />

      {/* Ambient Gradient Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[var(--color-primary)] opacity-10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[var(--color-accent)] opacity-10 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 w-full max-w-4xl px-6"
      >
        <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-widest">
          <span className="relative flex h-2 w-2 rounded-full bg-emerald-500">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          </span>
          AI Scout Active
        </div>

        <h1 className="text-6xl md:text-8xl font-display mb-8 text-[var(--color-ink)] leading-tight tracking-tight">
          Who are we <span className="text-[var(--color-primary)] relative">
            scouting
            <span className="absolute bottom-2 left-0 w-full h-3 bg-emerald-200/50 -z-10" />
          </span> today?
        </h1>

        <p className="text-[var(--color-muted)] mb-16 text-xl max-w-2xl mx-auto leading-relaxed font-medium">
          Enter a player's name to launch a high-fidelity tactical dossier, driven by an autonomous multi-agent analytical pipeline.
        </p>

        <div className="relative w-full max-w-2xl mx-auto mb-24 group">
          <div className="absolute -inset-1 bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-accent)] to-[var(--color-primary)] rounded-full blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
          <div className="relative flex items-center">
            <div className="absolute left-6 text-slate-400 group-focus-within:text-[var(--color-primary)] transition-colors">
              <Search size={24} />
            </div>
            <input
              type="text"
              className="input-premium w-full pl-14 pr-40"
              placeholder="Search player (e.g. Jude Bellingham)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
            <button
              onClick={startScouting}
              disabled={loading || !query}
              className="absolute right-2 top-2 bottom-2 btn-primary"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Launch Scout"}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mb-12 p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 max-w-md mx-auto font-medium shadow-sm"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full max-w-md mx-auto space-y-4"
          >
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center justify-between">
              <span>Analyzing Player Data</span>
              <span className="font-mono">ETA: ~60s</span>
            </div>
            {steps.map((step, idx) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="group flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-200 shadow-sm transition-all duration-300"
                style={{
                  borderLeft: `4px solid ${step.color}`,
                  opacity: step.status === 'pending' ? 0.7 : 1,
                  transform: step.status === 'loading' ? 'scale(1.02)' : 'scale(1)'
                }}
              >
                <div className="relative w-8 h-8 flex items-center justify-center rounded-full transition-colors duration-500"
                     style={{ color: step.status === 'complete' ? 'var(--color-report)' : 'var(--color-muted)' }}>
                  {step.status === 'complete' ? (
                    <motion.div initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }}>
                      <CheckCircle size={24} fill="currentColor" className="text-white bg-emerald-500 rounded-full" />
                    </motion.div>
                  ) : step.status === 'loading' ? (
                    <div className="relative">
                      <div className="absolute inset-0 rounded-full bg-current opacity-20 animate-ping" />
                      <Loader2 className="animate-spin" size={24} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-slate-200" />
                  )}
                </div>
                <span className={`flex-1 text-left font-semibold transition-colors duration-300 ${step.status === 'complete' ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600'}`}>
                  {step.label}
                </span>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                  <Clock size={14} />
                  <span>{step.status === 'loading' ? 'SCANNING' : step.status === 'complete' ? 'DONE' : 'QUEUED'}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
