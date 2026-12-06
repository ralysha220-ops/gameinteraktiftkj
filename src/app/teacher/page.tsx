'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  GraduationCap,
  Printer,
  Settings,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ErrorState, LoadingState } from '@/components/ui/StatePanel';
import type {
  ClassRoom,
  Competency,
  CompetencyScore,
  LearningRecommendation,
  Mission,
  SimulationAttemptRecord,
  StudentAnswerRecord,
} from '@/types';

interface StudentDetail {
  studentId: string;
  fullName: string;
  email: string;
  xp: number;
  level: number;
  completedMissions: number;
  avgScore: number;
  needsRemedial: boolean;
  readyEnrichment: boolean;
  scores: CompetencyScore[];
  recommendations: LearningRecommendation[];
  recentAnswers: StudentAnswerRecord[];
  recentSims: SimulationAttemptRecord[];
}

interface TeacherDashboardPayload {
  activeClass: ClassRoom;
  kpis: {
    totalStudents: number;
    activeStudents: number;
    totalMissions: number;
    avgClassMastery: number;
    highestCompetency: { competencyName: string; avgScore: number } | null;
    lowestCompetency: { competencyName: string; avgScore: number } | null;
    remedialStudents: number;
    enrichmentStudents: number;
  };
  competencies: Competency[];
  performanceSummaries: {
    competencyId: string;
    competencyName: string;
    masteryRate: number;
    avgScore: number;
    assessedStudents: number;
  }[];
  classRecommendation: string;
  students: StudentDetail[];
  missions: Mission[];
}

function cellColor(score: number, evidence: number) {
  if (evidence === 0) return 'bg-slate-900 text-slate-500';
  if (evidence < 3) return 'bg-slate-800 text-slate-300';
  if (score >= 90) return 'bg-emerald-500/30 text-emerald-200 border-emerald-500/40';
  if (score >= 80) return 'bg-cyan-500/30 text-cyan-200 border-cyan-500/40';
  if (score >= 60) return 'bg-amber-500/30 text-amber-200 border-amber-500/40';
  return 'bg-rose-500/35 text-rose-200 border-rose-500/50';
}

export default function TeacherDashboardPage() {
  const [data, setData] = useState<TeacherDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentDetail | null>(null);
  const [qText, setQText] = useState('');
  const [qExpl, setQExpl] = useState('');
  const [qMission, setQMission] = useState('M2-IP-CITY');
  const [qOpts, setQOpts] = useState(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/teacher/dashboard');
      if (!res.ok) {
        throw new Error('Halaman ini hanya dapat diakses oleh akun Guru atau Super Admin.');
      }
      const payload = await res.json();
      setData(payload);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat dashboard guru');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const toggleLeaderboard = async () => {
    if (!data) return;
    await fetch('/api/teacher/dashboard', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'toggle_leaderboard',
        classId: data.activeClass.id,
        leaderboardVisible: !data.activeClass.leaderboardVisible,
      }),
    });
    loadDashboard();
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    const mission = data.missions.find((m) => m.id === qMission) ?? data.missions[0];
    const res = await fetch('/api/teacher/dashboard', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_question',
        question: {
          missionId: mission.id,
          competencyId: mission.competencyId,
          questionText: qText,
          explanation: qExpl,
          options: qOpts,
          correctIndex: qCorrect,
        },
      }),
    });
    if (res.ok) {
      setStatusMsg('Soal evaluasi baru berhasil ditambahkan ke bank soal misi.');
      setQText('');
      setQExpl('');
      setQOpts(['', '', '', '']);
    }
  };

  if (loading) return <LoadingState message="Memuat Teacher Analytics Dashboard..." />;
  if (error || !data) {
    return (
      <div className="space-y-4">
        <ErrorState message={error || 'Akses ditolak'} />
        <div className="text-center">
          <Link href="/login" className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-slate-950">
            Login sebagai Guru TJKT
          </Link>
        </div>
      </div>
    );
  }

  const chartData = data.performanceSummaries
    .filter((s) => s.assessedStudents > 0)
    .map((s) => ({
      name: s.competencyName.split(' ').slice(0, 2).join(' '),
      penguasaan: s.masteryRate,
      rataRata: s.avgScore,
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
            <GraduationCap className="h-4 w-4" /> Teacher Analytics · Kelas {data.activeClass.name} (Kode:{' '}
            {data.activeClass.inviteCode})
          </span>
          <h1 className="text-2xl font-black text-white">Dashboard Analisis Kompetensi Kelas</h1>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={toggleLeaderboard}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-cyan-400"
          >
            {data.activeClass.leaderboardVisible ? (
              <>
                <Eye className="h-4 w-4 text-emerald-400" /> Leaderboard Publik: TAMPIL
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4 text-amber-400" /> Leaderboard Publik: TERSEMBUNYI
              </>
            )}
          </button>

          <a
            href="/api/teacher/export"
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <Download className="h-3.5 w-3.5" /> Ekspor Excel (CSV)
          </a>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-cyan-300"
          >
            <Printer className="h-4 w-4" /> Ekspor PDF
          </button>
        </div>
      </div>

      {/* KPI Grid (8 Metrics per SRS Section 11) */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Siswa Aktif / Total</div>
          <div className="mt-1 text-2xl font-black text-white">
            {data.kpis.activeStudents} / {data.kpis.totalStudents}
          </div>
          <div className="text-[11px] text-slate-400">{data.kpis.totalMissions} Misi Tersedia</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Rata-rata Penguasaan Kelas</div>
          <div className="mt-1 text-2xl font-black text-cyan-300">{data.kpis.avgClassMastery}%</div>
          <div className="text-[11px] text-slate-400">
            Tertinggi: {data.kpis.highestCompetency?.competencyName ?? '-'}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Kompetensi Terendah</div>
          <div className="mt-1 text-lg font-black text-rose-300">
            {data.kpis.lowestCompetency?.competencyName ?? '-'}
          </div>
          <div className="text-[11px] text-slate-400">
            Rata-rata: {data.kpis.lowestCompetency?.avgScore ?? 0}%
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Remedial vs Pengayaan</div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-2xl font-black text-amber-400">
              {data.kpis.remedialStudents} Remedial
            </span>
            <span className="text-sm font-bold text-emerald-400">
              {data.kpis.enrichmentStudents} Pengayaan
            </span>
          </div>
        </div>
      </div>

      {/* Class Recommendation Banner */}
      <div className="rounded-2xl border border-amber-500/40 bg-amber-950/25 p-4 text-xs text-amber-100">
        <strong className="flex items-center gap-1.5 text-amber-300">
          <Sparkles className="h-4 w-4" /> Rekomendasi Pengajaran Otomatis:
        </strong>
        <p className="mt-1 text-sm font-medium">{data.classRecommendation}</p>
      </div>

      {/* Class Performance Analytics Chart */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5">
        <h2 className="mb-3 text-sm font-bold text-white">
          Class Performance Analytics (% Siswa Menguasai vs Skor Rata-rata)
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="penguasaan" name="% Menguasai" fill="#22d3ee" radius={[6, 6, 0, 0]} />
              <Bar dataKey="rataRata" name="Skor Rata-rata" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CLASS COMPETENCY HEATMAP */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3 overflow-x-auto">
        <h2 className="text-sm font-bold text-white">
          Class Competency Heatmap (Klik Nama Siswa untuk Detail Lengkap)
        </h2>
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2 pr-3">Siswa</th>
              <th className="px-2 py-2">Rata-rata</th>
              {data.competencies.slice(0, 7).map((c) => (
                <th key={c.id} className="px-2 py-2 text-center">
                  {c.name.split(' ')[0]}
                </th>
              ))}
              <th className="px-2 py-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {data.students.map((st) => (
              <tr key={st.studentId} className="hover:bg-slate-800/40">
                <td className="py-2.5 pr-3">
                  <button
                    onClick={() => setSelectedStudent(st)}
                    className="font-bold text-cyan-300 hover:underline text-left"
                  >
                    {st.fullName}
                  </button>
                  <div className="text-[10px] text-slate-400">
                    Lv.{st.level} · {st.xp} XP
                  </div>
                </td>
                <td className="px-2 py-2 font-mono font-bold text-white">{st.avgScore}%</td>
                {data.competencies.slice(0, 7).map((c) => {
                  const sc = st.scores.find((s) => s.competencyId === c.id);
                  return (
                    <td key={c.id} className="px-1.5 py-2 text-center">
                      <span
                        className={`inline-block w-14 rounded-lg border py-1 font-mono text-[11px] font-bold ${cellColor(
                          sc?.score ?? 0,
                          sc?.evidenceCount ?? 0
                        )}`}
                      >
                        {sc && sc.evidenceCount > 0 ? `${sc.score}%` : '-'}
                      </span>
                    </td>
                  );
                })}
                <td className="px-2 py-2 text-right">
                  {st.needsRemedial ? (
                    <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
                      Perlu Remedial
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      On Track
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Question Form (Teacher Content Management) */}
      <form
        onSubmit={handleCreateQuestion}
        className="no-print rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3"
      >
        <h2 className="flex items-center gap-2 text-sm font-bold text-cyan-300">
          <Settings className="h-4 w-4" /> Tambah Soal Evaluasi Baru ke Misi
        </h2>
        {statusMsg && (
          <div className="rounded-lg bg-emerald-500/20 px-3 py-2 text-xs text-emerald-200">
            {statusMsg}
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          <select
            value={qMission}
            onChange={(e) => setQMission(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          >
            {data.missions.map((m) => (
              <option key={m.id} value={m.id}>
                Level {m.levelNumber}: {m.title}
              </option>
            ))}
          </select>
          <input
            required
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder="Pertanyaan evaluasi..."
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          {qOpts.map((opt, idx) => (
            <input
              key={idx}
              required
              value={opt}
              onChange={(e) => {
                const next = [...qOpts];
                next[idx] = e.target.value;
                setQOpts(next);
              }}
              placeholder={`Pilihan ${['A', 'B', 'C', 'D'][idx]}`}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          ))}
          <select
            value={qCorrect}
            onChange={(e) => setQCorrect(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-amber-300"
          >
            <option value={0}>Kunci Jawaban: A</option>
            <option value={1}>Kunci Jawaban: B</option>
            <option value={2}>Kunci Jawaban: C</option>
            <option value={3}>Kunci Jawaban: D</option>
          </select>
          <input
            required
            value={qExpl}
            onChange={(e) => setQExpl(e.target.value)}
            placeholder="Pembahasan singkat setelah siswa menjawab..."
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black text-slate-950"
        >
          Simpan Soal ke Database
        </button>
      </form>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-cyan-500/40 bg-slate-900 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <UserCheck className="h-7 w-7 text-cyan-300" />
                <div>
                  <h3 className="text-lg font-extrabold text-white">{selectedStudent.fullName}</h3>
                  <p className="text-xs text-slate-400">
                    {selectedStudent.email} · Rata-rata Kompetensi: {selectedStudent.avgScore}%
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-amber-300">Rekomendasi Remedial</h4>
              {selectedStudent.recommendations.length === 0 ? (
                <p className="text-xs text-slate-400">Tidak ada rekomendasi remedial mendesak.</p>
              ) : (
                selectedStudent.recommendations.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                    <div className="font-bold text-white">{r.competencyName}</div>
                    <p className="text-slate-300">{r.evidenceReason}</p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-cyan-300">Riwayat Percobaan Simulasi</h4>
              {selectedStudent.recentSims.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                >
                  <span>
                    {s.simulationType} ({s.missionId})
                  </span>
                  <span className={s.isSuccess ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {s.scorePercent}% · {s.timeSpentSec}s
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
