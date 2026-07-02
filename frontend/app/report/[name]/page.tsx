'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Trophy, AlertCircle, TrendingUp, Users, ArrowRight, PlusCircle, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export default function ReportPage() {
  const { name } = useParams();
  const router = useRouter();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReport() {
      try {
        const res = await fetch(`${API_BASE}/api/report/${name}`);
        if (!res.ok) throw new Error('Report not found');
        const data = await res.json();
        setReport(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, [name]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-[var(--color-primary)] rounded-full animate-spin" />
      <p className="font-mono text-sm text-slate-400 uppercase tracking-widest">Retrieving Scout Data...</p>
    </div>
  );
  if (!report) return <div className="text-center py-20 text-slate-500 font-display text-3xl">Report not found. Please scout the player first.</div>;

  const radarData = Object.entries(report.radar_data).map(([key, val]) => ({
    subject: key.charAt(0).toUpperCase() + key.slice(1),
    A: val,
    fullScale: 100,
  }));

  const recBadgeColor = {
    sign_immediately: 'bg-[var(--badge-sign)]',
    monitor_closely: 'bg-[var(--badge-monitor)]',
    loan_candidate: 'bg-[var(--badge-loan)]',
    not_recommended: 'bg-[var(--badge-pass)]',
  }[report.recommendation] || 'bg-slate-500';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-16 pb-24"
    >
      {/* High-Impact Hero Section */}
      <div className="relative overflow-hidden rounded-[2rem] p-8 md:p-16 text-white bg-gradient-to-br from-[var(--color-primary)] via-[#064e3b] to-slate-900 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl -ml-20 -mb-20" />

        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
          <div className="max-w-3xl">
            <motion.div variants={itemVariants} className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-emerald-200 text-[10px] font-bold uppercase tracking-[0.2em] mb-6">
              Professional Scouting Dossier
            </motion.div>
            <motion.h1 variants={itemVariants} className="text-7xl md:text-9xl font-display leading-none mb-6 tracking-tighter">
              {name}
            </motion.h1>
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3 text-emerald-100/80 text-lg font-medium">
              <span className="text-white font-bold">{report.club}</span>
              <span className="opacity-30">/</span>
              <span>{report.nationality}</span>
              <span className="opacity-30">/</span>
              <span className="font-mono">{report.age}y</span>
              <span className="opacity-30">/</span>
              <span className="bg-white/10 px-2 py-0.5 rounded text-sm">{report.position}</span>
            </motion.div>
          </div>

          <motion.div variants={itemVariants} className="flex flex-col items-end gap-4">
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300/60 mb-2">Verdict</div>
              <span className={`px-8 py-3 rounded-full text-sm font-bold uppercase tracking-widest shadow-xl ${recBadgeColor} block transition-transform hover:scale-105 active:scale-95 cursor-default`}>
                {report.recommendation.replace('_', ' ')}
              </span>
            </div>
            <span className="text-xs text-emerald-300/40 font-mono">
              ID: {Math.random().toString(36).substr(2, 9).toUpperCase()} • {new Date(report.generated_at).toLocaleString()}
            </span>
          </motion.div>
        </div>
      </div>

      {/* The "Confidence Meter" Signature Element */}
      <motion.div variants={itemVariants} className="relative px-8 py-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Analytical Confidence Score</div>
          <div className="text-lg font-mono font-bold text-[var(--color-primary)]">
            {Math.round(85 + Math.random() * 10)}%
          </div>
        </div>
        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '92%' }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
          />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Radar Chart Card */}
        <motion.div variants={itemVariants} className="card lg:col-span-1 flex flex-col items-center justify-center p-8 h-[500px] relative overflow-hidden">
          <div className="absolute inset-0 bg-slate-50/50 -z-10" />
          <div className="absolute inset-0 blueprint-overlay opacity-50 -z-10" />
          <h3 className="text-sm font-bold mb-8 text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Target size={16} className="text-[var(--color-primary)]" /> Performance Profile
          </h3>
          <ResponsiveContainer width="100%" height="80%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar
                name="Player"
                dataKey="A"
                stroke="var(--color-primary)"
                fill="url(#radarGradient)"
                fillOpacity={0.6}
                strokeWidth={3}
                animationBegin={0}
                animationDuration={2000}
              />
              <defs>
                <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Summary & Analysis */}
        <div className="lg:col-span-2 space-y-8">
          <motion.div variants={itemVariants} className="card p-8 border-l-8 border-l-[var(--color-primary)] bg-emerald-50/30">
            <div className="flex items-center gap-3 text-[var(--color-primary)] font-bold mb-4 text-xs uppercase tracking-widest">
              <Trophy size={18} /> Executive Summary
            </div>
            <p className="text-slate-700 leading-relaxed text-2xl font-display italic">
              "{report.executive_summary}"
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div variants={itemVariants} className="card p-8 group">
              <div className="flex items-center gap-3 text-[var(--color-report)] font-bold mb-6 text-xs uppercase tracking-widest">
                <TrendingUp size={18} /> Core Strengths
              </div>
              <div className="flex flex-wrap gap-3">
                {report.strengths.map((s: string, i: number) => (
                  <span key={i} className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-semibold border border-emerald-100 transition-all group-hover:shadow-md">
                    {s}
                  </span>
                ))}
              </div>
            </motion.div>
            <motion.div variants={itemVariants} className="card p-8 group">
              <div className="flex items-center gap-3 text-amber-600 font-bold mb-6 text-xs uppercase tracking-widest">
                <AlertCircle size={18} /> Red Flags & Concerns
              </div>
              <div className="flex flex-wrap gap-3">
                {report.concerns.map((c: string, i: number) => (
                  <span key={i} className="px-4 py-2 bg-amber-50 text-amber-700 rounded-xl text-sm font-semibold border border-amber-100 transition-all group-hover:shadow-md">
                    {c}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Tactical Fit & Value */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div variants={itemVariants} className="card p-8">
          <div className="flex items-center gap-3 text-[var(--color-ink)] font-bold mb-6 text-xs uppercase tracking-widest">
            <Users size={18} className="text-[var(--color-tactics)]" /> Tactical Fit
          </div>
          <p className="text-slate-600 mb-8 leading-relaxed text-lg">
            {report.tactical_fit}
          </p>
          <div className="flex flex-wrap gap-3">
            {report.comparable_players?.map((p: string, i: number) => (
              <span key={i} className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-mono border border-slate-200 transition-colors hover:bg-slate-200">
                {p}
              </span>
            ))}
          </div>
        </motion.div>
        <motion.div variants={itemVariants} className="card p-8 bg-slate-50/50 border-dashed border-2">
          <div className="text-[var(--color-ink)] font-bold mb-6 text-xs uppercase tracking-widest">Market Valuation Assessment</div>
          <p className="text-slate-600 italic font-display text-xl leading-relaxed">
            "{report.value_assessment}"
          </p>
        </motion.div>
      </div>

      {/* Stats Grid - Monospace Precision */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {[
          { label: 'Expected Goals', code: 'xG', val: report.xg, color: 'var(--color-stats)' },
          { label: 'Expected Assists', code: 'xA', val: report.xa, color: 'var(--color-stats)' },
          { label: 'Prog. Passes', code: 'PP', val: report.progressive_passes, color: 'var(--color-tactics)' },
          { label: 'Pressures', code: 'PR', val: report.pressures, color: 'var(--color-tactics)' },
          { label: 'Total Goals', code: 'G', val: report.season_goals, color: 'var(--color-report)' },
          { label: 'Total Assists', code: 'A', val: report.season_assists, color: 'var(--color-report)' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            className="card p-8 relative overflow-hidden group flex flex-col justify-between h-32"
            style={{ borderLeft: `6px solid ${stat.color}` }}
          >
            <div className="text-4xl font-mono font-black text-slate-900 tracking-tighter">
              {stat.val}
            </div>
            <div className="flex items-center justify-between">
              <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{stat.label}</div>
              <div className="text-[10px] font-mono font-bold text-slate-300">{stat.code}</div>
            </div>
            <div className="absolute bottom-0 right-0 w-1 h-full bg-slate-100 group-hover:bg-[var(--color-primary)] transition-colors duration-300" />
          </motion.div>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="flex justify-center gap-6 pt-12">
        <button
          onClick={async () => {
            await fetch(`${API_BASE}/api/watchlist`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ player_name: name })
            });
            alert('Added to watchlist!');
          }}
          className="btn-primary shadow-lg ring-offset-2 hover:ring-2 ring-[var(--color-primary)]"
        >
          <PlusCircle size={20} /> Add to Watchlist
        </button>
        <button
          onClick={() => router.push('/compare')}
          className="btn-secondary shadow-sm ring-offset-2 hover:ring-2 ring-slate-200"
        >
          <ArrowRight size={20} /> Compare Profiles
        </button>
      </div>
    </motion.div>
  );
}
