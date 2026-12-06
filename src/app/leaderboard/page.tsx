'use client';

import React, { useEffect, useState } from 'react';
import { Award, Clock, EyeOff, Flame, ShieldCheck, Trophy, Zap } from 'lucide-react';
import { EmptyState, LoadingState } from '@/components/ui/StatePanel';

const CATEGORIES = [
  { id: 'top_xp', label: '1. Top XP (Game)', type: 'game', icon: Zap },
  { id: 'best_detective', label: '2. Best Detective (Game)', type: 'game', icon: Award },
  { id: 'fastest_solver', label: '3. Fastest Solver (Game)', type: 'game', icon: Clock },
  { id: 'most_consistent', label: '4. Most Consistent (Game)', type: 'game', icon: Flame },
  { id: 'network_master', label: '5. Network Master (Kompetensi)', type: 'competency', icon: ShieldCheck },
  { id: 'best_class', label: '6. Best Class (Kelas)', type: 'game', icon: Trophy },
];

interface LeaderboardEntry {
  rank: number;
  id: string;
  label: string;
  subtitle: string;
  metricValue: number;
  metricUnit: string;
  competencyAvg: number;
}

export default function LeaderboardPage() {
  const [category, setCategory] = useState('top_xp');
  const [period, setPeriod] = useState('weekly');
  const [scope, setScope] = useState('class');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [hiddenMsg, setHiddenMsg] = useState<string | null>(null);
  const [rankingType, setRankingType] = useState<'game' | 'competency'>('game');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?category=${category}&period=${period}&scope=${scope}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.hiddenByTeacher) {
          setHiddenMsg(d.message);
          setEntries([]);
        } else {
          setHiddenMsg(null);
          setEntries(d.entries ?? []);
          setRankingType(d.rankingType ?? 'game');
        }
      })
      .finally(() => setLoading(false));
  }, [category, period, scope]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Leaderboard Kota Digital</h1>
          <p className="text-sm text-slate-400">
            Memisahkan <strong className="text-cyan-300">Game Ranking</strong> (XP/Aktivitas) dari{' '}
            <strong className="text-emerald-300">Competency Ranking</strong> (Penguasaan Materi).
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
          >
            <option value="daily">Harian</option>
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
            <option value="semester">Semester</option>
          </select>

          <select
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
          >
            <option value="class">Kelas</option>
            <option value="grade">Angkatan</option>
            <option value="school">Sekolah</option>
          </select>
        </div>
      </div>

      {/* Category Switcher */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-bold transition ${
                active
                  ? cat.type === 'competency'
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                    : 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {cat.label}
              </span>
              <span className="rounded bg-slate-950 px-2 py-0.5 text-[10px] uppercase">
                {cat.type === 'competency' ? 'Akademik' : 'Game'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ranking Notice */}
      <div
        className={`rounded-xl border px-4 py-2.5 text-xs ${
          rankingType === 'competency'
            ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
            : 'border-cyan-500/30 bg-cyan-950/20 text-cyan-200'
        }`}
      >
        {rankingType === 'competency'
          ? 'Competency Ranking dihitung murni dari rata-rata penguasaan 14 kompetensi TJKT (0–100%), bukan frekuensi bermain.'
          : 'Game Ranking mengukur XP, misi selesai, kecepatan, dan konsistensi bermain. Nilai akademik tetap terpisah.'}
      </div>

      {loading ? (
        <LoadingState message="Memuat peringkat..." />
      ) : hiddenMsg ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-950/20 p-10 text-center">
          <EyeOff className="mb-3 h-8 w-8 text-amber-400" />
          <h3 className="text-sm font-bold text-white">Leaderboard Publik Kelas Disembunyikan</h3>
          <p className="mt-1 max-w-md text-xs text-slate-300">{hiddenMsg}</p>
        </div>
      ) : entries.length === 0 ? (
        <EmptyState title="Belum Ada Peringkat" description="Belum ada data aktivitas pada filter ini." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/85">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/80 text-slate-400">
              <tr>
                <th className="px-4 py-3">Peringkat</th>
                <th className="px-4 py-3">Nama / Kelas</th>
                <th className="px-4 py-3 text-right">Skor Utama</th>
                <th className="px-4 py-3 text-right">Rata-rata Kompetensi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {entries.map((entry, idx) => (
                <tr key={entry.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-black text-amber-300">#{idx + 1}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-white">{entry.label}</div>
                    <div className="text-[11px] text-slate-400">{entry.subtitle}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-cyan-300">
                    {entry.metricValue} {entry.metricUnit}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-emerald-300">
                    {entry.competencyAvg}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
