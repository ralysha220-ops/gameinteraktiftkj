'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Compass,
  Lightbulb,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StatePanel';
import type {
  CompetencyScore,
  LearningHistoryEntry,
  LearningRecommendation,
} from '@/types';

interface StudentAnalyticsData {
  overallMastery: number;
  totalEvidence: number;
  scores: CompetencyScore[];
  mastered: CompetencyScore[];
  needsImprovement: CompetencyScore[];
  recommendations: LearningRecommendation[];
  completedMissions: string[];
  history: LearningHistoryEntry[];
}

function heatBadge(score: number, evidence: number) {
  if (evidence < 3 && evidence > 0) return 'border-slate-700 bg-slate-800/80 text-slate-300';
  if (evidence === 0) return 'border-slate-800 bg-slate-950 text-slate-500';
  if (score >= 90) return 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200';
  if (score >= 80) return 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200';
  if (score >= 60) return 'border-amber-500/50 bg-amber-500/20 text-amber-200';
  return 'border-rose-500/50 bg-rose-500/20 text-rose-200';
}

export default function StudentAnalyticsPage() {
  const [data, setData] = useState<StudentAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/analytics/student')
      .then(async (r) => {
        if (!r.ok) throw new Error('Silakan login sebagai Siswa untuk melihat analitik kompetensi Anda.');
        return r.json();
      })
      .then((d) => setData(d))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Menganalisis 14 kompetensi TJKT Anda..." />;
  if (error || !data) {
    return (
      <div className="space-y-4">
        <ErrorState message={error || 'Data analitik tidak tersedia.'} />
        <div className="text-center">
          <Link href="/login" className="rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950">
            Login Akun Siswa
          </Link>
        </div>
      </div>
    );
  }

  const radarData = data.scores.slice(0, 8).map((s) => ({
    subject: s.competencyName.split(' ').slice(0, 2).join(' '),
    score: s.score,
  }));

  const progressData = [...data.history]
    .reverse()
    .map((h, i) => ({
      step: `#${i + 1}`,
      nilai: h.scoreDelta,
      label: h.summary,
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
            Intelligent Learning Analytics
          </span>
          <h1 className="text-2xl font-black text-white">MY NETWORK COMPETENCY</h1>
          <p className="text-sm text-slate-400">
            Status kompetensi dihitung dari gabungan evaluasi soal & simulasi (minimal 3 bukti sebelum
            status penguasaan ditetapkan).
          </p>
        </div>
        <Link
          href="/simulate"
          className="rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-300"
        >
          Latih Kompetensi di Simulator
        </Link>
      </div>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Total Penguasaan Kompetensi</div>
          <div className="mt-1 text-3xl font-black text-cyan-300">{data.overallMastery}%</div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full bg-cyan-400" style={{ width: `${data.overallMastery}%` }} />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Kompetensi Dikuasai</div>
          <div className="mt-1 text-3xl font-black text-emerald-400">{data.mastered.length}</div>
          <div className="mt-1 text-[11px] text-slate-400">Dari 14 kompetensi inti TJKT</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Perlu Peningkatan</div>
          <div className="mt-1 text-3xl font-black text-amber-400">{data.needsImprovement.length}</div>
          <div className="mt-1 text-[11px] text-slate-400">Prioritas rekomendasi belajar</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Misi Selesai & Bukti</div>
          <div className="mt-1 text-3xl font-black text-white">{data.completedMissions.length}/5</div>
          <div className="mt-1 text-[11px] text-slate-400">{data.totalEvidence} bukti penilaian tercatat</div>
        </div>
      </div>

      {/* Radar Chart & Learning Progress Chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <BarChart3 className="h-4 w-4 text-cyan-300" /> Radar Penguasaan Kompetensi
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#cbd5e1', fontSize: 10 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 9 }} />
                <Radar
                  name="Skor"
                  dataKey="score"
                  stroke="#22d3ee"
                  fill="#22d3ee"
                  fillOpacity={0.3}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <TrendingUp className="h-4 w-4 text-emerald-400" /> Grafik Perkembangan Belajar
          </h2>
          {progressData.length === 0 ? (
            <EmptyState
              title="Belum ada riwayat aktivitas"
              description="Selesaikan soal atau simulasi untuk melihat grafik perkembangan Anda."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="step" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="nilai"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.25}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Intelligent Recommendation Engine */}
      <div className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-amber-300">
          <Lightbulb className="h-5 w-5" /> Intelligent Learning Recommendations (Berbasis Bukti Evaluasi)
        </div>
        {data.recommendations.length === 0 ? (
          <p className="text-xs text-slate-300">
            Belum ada kelemahan kritis terdeteksi, atau terus selesaikan misi agar mesin analitik
            memiliki bukti penilaian yang memadai.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl border border-slate-800 bg-slate-950/85 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{rec.competencyName}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      rec.priority === 'high'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    Prioritas {rec.priority}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  <strong>Alasan Analisis:</strong> {rec.evidenceReason}
                </p>
                <div className="text-xs">
                  <div className="mb-1 font-semibold text-cyan-300">Langkah Belajar yang Direkomendasikan:</div>
                  <ol className="list-decimal space-y-0.5 pl-4 text-slate-300">
                    {rec.recommendedTopics.map((topic, idx) => (
                      <li key={idx}>{topic}</li>
                    ))}
                  </ol>
                </div>
                {rec.recommendedMissionId && (
                  <Link
                    href={`/simulate?mission=${rec.recommendedMissionId}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950"
                  >
                    <Compass className="h-3.5 w-3.5" /> Latih via {rec.recommendedMissionTitle}
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Personal Competency Heatmap (14 Competencies) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
        <h2 className="text-sm font-bold text-white">Peta Kompetensi Pribadi (14 Kompetensi TJKT)</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.scores.map((comp) => (
            <div
              key={comp.competencyId}
              className={`rounded-xl border p-3 text-xs ${heatBadge(comp.score, comp.evidenceCount)}`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>{comp.competencyName}</span>
                <span>{comp.evidenceCount > 0 ? `${comp.score}%` : '-'}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] opacity-90">
                <span>{comp.status}</span>
                <span>{comp.evidenceCount} bukti</span>
              </div>
              {comp.weakIndicators.length > 0 && (
                <div className="mt-2 flex items-start gap-1 text-[10px] text-rose-200">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>Kendala: {comp.weakIndicators.join(', ')}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Learning History */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3">
        <h2 className="text-sm font-bold text-white">Riwayat Perkembangan Terbaru</h2>
        <div className="space-y-2">
          {data.history.map((h) => (
            <div
              key={h.id}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs"
            >
              <span className="flex items-center gap-2 text-slate-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                {h.summary}
              </span>
              <span className="font-mono text-slate-400">{h.recordedAt.slice(0, 10)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
