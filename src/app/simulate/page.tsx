'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Cpu,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { LoadingState } from '@/components/ui/StatePanel';
import { DeviceIdSim } from '@/components/simulations/DeviceIdSim';
import { AssemblySim } from '@/components/simulations/AssemblySim';
import { IpConfigSim } from '@/components/simulations/IpConfigSim';
import { CliTerminalSim } from '@/components/simulations/CliTerminalSim';
import { TopologyBuilderSim } from '@/components/simulations/TopologyBuilderSim';
import { TroubleshootingSim } from '@/components/simulations/TroubleshootingSim';
import { QuizEngine } from '@/components/simulations/QuizEngine';
import { soundFx } from '@/game/audio/soundFx';
import type { Mission, PublicAssessmentQuestion, SimulationType } from '@/types';

const SIM_TABS: { type: SimulationType; label: string; missionId: string }[] = [
  { type: 'device_id', label: 'A. Device ID', missionId: 'M1-VILLAGE-DEVICES' },
  { type: 'assembly', label: 'B. Network Assembly', missionId: 'M1-VILLAGE-DEVICES' },
  { type: 'ip_config', label: 'C. IP Configuration', missionId: 'M2-IP-CITY' },
  { type: 'cli', label: 'E. CLI Terminal', missionId: 'M3-SERVER-DISTRICT' },
  { type: 'topology', label: 'F. Topology Builder', missionId: 'M4-NOC-ROUTING' },
  { type: 'troubleshooting', label: 'D. Troubleshooting & ACL', missionId: 'M5-CYBER-CITY' },
];

interface SimOutcome {
  isSuccess: boolean;
  scorePercent: number;
  errorsDetected: string[];
  feedback: string;
  reward: {
    xpAwarded: number;
    coinsAwarded: number;
    newLevel: number;
    unlockedAreas: string[];
    newAchievements: { code: string; title: string; xpBonus: number; coinsBonus: number }[];
  };
}

function SimulateWorkspaceInner() {
  const searchParams = useSearchParams();
  const initialMode = (searchParams.get('mode') as SimulationType) || 'device_id';
  const initialMission = searchParams.get('mission');

  const [activeMode, setActiveMode] = useState<SimulationType>(initialMode);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [questions, setQuestions] = useState<PublicAssessmentQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTs, setStartTs] = useState<number>(Date.now());
  const [outcome, setOutcome] = useState<SimOutcome | null>(null);
  const [authWarning, setAuthWarning] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/missions')
      .then((r) => r.json())
      .then((d) => {
        setMissions(d.missions ?? []);
        setQuestions(d.questions ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const currentTab = SIM_TABS.find((t) => t.type === activeMode) ?? SIM_TABS[0];
  const activeMissionId = initialMission || currentTab.missionId;
  const mission = missions.find((m) => m.id === activeMissionId) ?? missions[0];
  const missionQuestions = questions.filter((q) => q.missionId === activeMissionId);

  const handleSimSubmit = async (payload: Record<string, unknown>) => {
    setSubmitting(true);
    setAuthWarning(null);
    const timeSpentSec = Math.max(5, Math.round((Date.now() - startTs) / 1000));
    try {
      const res = await fetch('/api/simulations/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          missionId: activeMissionId,
          simulationType: activeMode,
          timeSpentSec,
          payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthWarning(data.error || 'Silakan login terlebih dahulu agar progres & kompetensi terekam.');
        return;
      }
      setOutcome(data);
      if (data.isSuccess) soundFx.playSuccess();
      else soundFx.playAlert();
      setStartTs(Date.now());
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Menyiapkan Laboratorium Simulasi Jaringan..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">Laboratorium Simulasi Jaringan</h1>
          <p className="text-sm text-slate-400">
            Selesaikan simulasi & evaluasi untuk membuka wilayah Kota Digital dan meningkatkan
            skor kompetensi TJKT.
          </p>
        </div>
        <Link
          href="/game"
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-cyan-300 hover:border-cyan-400"
        >
          Kembali ke Peta Kota
        </Link>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        {SIM_TABS.map((tab) => (
          <button
            key={tab.type}
            onClick={() => {
              setActiveMode(tab.type);
              setOutcome(null);
              setStartTs(Date.now());
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeMode === tab.type
                ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {authWarning && (
        <div className="flex items-center justify-between rounded-2xl border border-amber-500/40 bg-amber-950/40 px-4 py-3 text-xs text-amber-200">
          <span>{authWarning}</span>
          <Link href="/login" className="rounded-lg bg-amber-400 px-3 py-1 font-bold text-slate-950">
            Login Sekarang
          </Link>
        </div>
      )}

      {/* Mission Brief */}
      {mission && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-bold uppercase text-cyan-300">
              <Cpu className="h-4 w-4" />
              Level {mission.levelNumber} · {mission.areaName}
            </span>
            <span className="text-xs font-semibold text-amber-300">
              Reward: +{mission.xpReward} XP · +{mission.coinReward} Koin
            </span>
          </div>
          <h2 className="mt-1 text-lg font-extrabold text-white">{mission.title}</h2>
          <p className="mt-1 text-xs text-slate-300">{mission.storyIntro}</p>
        </div>
      )}

      {/* Active Simulator Panel */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
        {activeMode === 'device_id' && (
          <DeviceIdSim onSubmit={handleSimSubmit} submitting={submitting} />
        )}
        {activeMode === 'assembly' && (
          <AssemblySim onSubmit={handleSimSubmit} submitting={submitting} />
        )}
        {activeMode === 'ip_config' && (
          <IpConfigSim onSubmit={handleSimSubmit} submitting={submitting} />
        )}
        {activeMode === 'cli' && (
          <CliTerminalSim onSubmit={handleSimSubmit} submitting={submitting} />
        )}
        {activeMode === 'topology' && (
          <TopologyBuilderSim onSubmit={handleSimSubmit} submitting={submitting} />
        )}
        {activeMode === 'troubleshooting' && (
          <TroubleshootingSim onSubmit={handleSimSubmit} submitting={submitting} />
        )}
      </div>

      {/* Simulation Outcome & Reward Banner */}
      {outcome && (
        <div
          className={`rounded-2xl border p-5 ${
            outcome.isSuccess
              ? 'border-emerald-500/50 bg-emerald-950/35'
              : 'border-rose-500/50 bg-rose-950/35'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {outcome.isSuccess ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-rose-400" />
              )}
              <div>
                <h3 className="text-base font-extrabold text-white">
                  {outcome.isSuccess ? 'Simulasi Berhasil!' : 'Perlu Perbaikan'} (Skor:{' '}
                  {outcome.scorePercent}%)
                </h3>
                <p className="text-xs text-slate-200">{outcome.feedback}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-950/80 px-4 py-2 text-xs font-bold">
              <span className="flex items-center gap-1 text-cyan-300">
                <Sparkles className="h-4 w-4" />+{outcome.reward.xpAwarded} XP
              </span>
              <span className="flex items-center gap-1 text-amber-300">
                <Coins className="h-4 w-4" />+{outcome.reward.coinsAwarded}
              </span>
              <span className="flex items-center gap-1 text-emerald-300">
                <Trophy className="h-4 w-4" />Lv.{outcome.reward.newLevel}
              </span>
            </div>
          </div>

          {outcome.errorsDetected.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-rose-200">
              {outcome.errorsDetected.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}

          {outcome.reward.newAchievements.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {outcome.reward.newAchievements.map((ach) => (
                <span
                  key={ach.code}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-200"
                >
                  <Award className="h-3.5 w-3.5" />
                  Badge Baru: {ach.title}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Server-Side Quiz Evaluation for the Mission */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <QuizEngine questions={missionQuestions} />
      </div>
    </div>
  );
}

export default function SimulatePage() {
  return (
    <Suspense fallback={<LoadingState message="Membuka simulator..." />}>
      <SimulateWorkspaceInner />
    </Suspense>
  );
}
