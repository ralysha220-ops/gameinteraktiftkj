'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Compass, Lock, PlayCircle } from 'lucide-react';
import { LoadingState } from '@/components/ui/StatePanel';
import type { LearningMaterial, Mission } from '@/types';

export default function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [unlockedAreas, setUnlockedAreas] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/missions')
      .then((r) => r.json())
      .then((d) => {
        setMissions(d.missions ?? []);
        setMaterials(d.materials ?? []);
        setCompleted(d.completedMissions ?? []);
        setUnlockedAreas(d.unlockedAreas ?? ['networking-village', 'computer-laboratory']);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Memuat Papan Misi Kota Digital..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">Papan Misi & Materi 5 Level</h1>
          <p className="text-sm text-slate-400">
            Setiap level memiliki tujuan pembelajaran, ringkasan materi TJKT, misi investigasi NPC,
            dan simulasi interaktif.
          </p>
        </div>
        <Link
          href="/game"
          className="rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-300"
        >
          Jelajahi di Peta Kota
        </Link>
      </div>

      {/* Daily Mission & Weekly Challenge */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4">
          <div className="text-xs font-black uppercase text-amber-300">Daily Mission</div>
          <div className="mt-1 text-sm font-bold text-white">
            Selesaikan minimal 1 simulasi jaringan hari ini
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Menjaga Learning Streak tetap menyala dan memberi bonus XP.
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/20 p-4">
          <div className="text-xs font-black uppercase text-cyan-300">Weekly Challenge</div>
          <div className="mt-1 text-sm font-bold text-white">
            Tuntaskan 5 Misi Kota Digital ({completed.length}/5 selesai)
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-cyan-400"
              style={{ width: `${Math.min(100, (completed.length / 5) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 5 Level Cards */}
      <div className="space-y-4">
        {missions.map((m) => {
          const isDone = completed.includes(m.id);
          const isUnlocked = m.levelNumber === 1 || unlockedAreas.includes(m.areaSlug);
          const mat = materials.find((item) => item.levelNumber === m.levelNumber);

          return (
            <div
              key={m.id}
              className={`rounded-2xl border p-5 transition ${
                isDone
                  ? 'border-emerald-500/40 bg-emerald-950/15'
                  : isUnlocked
                  ? 'border-slate-800 bg-slate-900/85'
                  : 'border-slate-800/60 bg-slate-950/60 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-cyan-300">
                    <Compass className="h-4 w-4" />
                    Level {m.levelNumber} · {m.areaName}
                    {isDone && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Selesai
                      </span>
                    )}
                    {!isUnlocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                        <Lock className="h-3 w-3" /> Selesaikan Level {m.levelNumber - 1}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-extrabold text-white">{m.title}</h2>
                  <p className="text-xs text-slate-300">{m.storyIntro}</p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="rounded-lg bg-slate-950 px-3 py-1 text-xs font-bold text-amber-300">
                    +{m.xpReward} XP · +{m.coinReward} Koin
                  </span>
                  <Link
                    href={`/simulate?mission=${m.id}&mode=${m.simulationType}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-cyan-300"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Jalankan Misi
                  </Link>
                </div>
              </div>

              {mat && (
                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
                  <div className="mb-1 flex items-center gap-1.5 font-bold text-amber-300">
                    <BookOpen className="h-3.5 w-3.5" /> Materi Singkat: {mat.title}
                  </div>
                  <p className="text-slate-300">{mat.contentMarkdown}</p>
                  <ul className="mt-2 list-disc space-y-0.5 pl-4 text-slate-400">
                    {mat.keyPoints.map((kp, i) => (
                      <li key={i}>{kp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
