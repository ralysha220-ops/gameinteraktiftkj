'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Cpu,
  MapPin,
  MessageSquare,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PhaserCityCanvas } from '@/components/game/PhaserCityCanvas';
import { LoadingState } from '@/components/ui/StatePanel';
import { CITY_ZONES, type CityNpc } from '@/game/data/cityMapData';
import type { DigitalCityScene } from '@/game/scenes/DigitalCityScene';
import { soundFx } from '@/game/audio/soundFx';
import type { Mission, PlayerProgress, UserProfile } from '@/types';

export default function GameWorldPage() {
  const sceneRef = useRef<DigitalCityScene | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [zoneLabel, setZoneLabel] = useState('1. Networking Village');
  const [nearNpc, setNearNpc] = useState<CityNpc | null>(null);
  const [dialogNpc, setDialogNpc] = useState<CityNpc | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then((r) => r.json()),
      fetch('/api/missions').then((r) => r.json()),
    ])
      .then(([meData, missionData]) => {
        setUser(meData.user);
        setProgress(meData.progress);
        setMissions(missionData.missions ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleZoneChanged = useCallback(
    (slug: string, name: string, x: number, y: number) => {
      setZoneLabel(name);
      if (user) {
        fetch('/api/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ position: { area: slug, x, y } }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const activeMission = dialogNpc
    ? missions.find((m) => m.id === dialogNpc.missionId) ?? null
    : null;

  if (loading) return <LoadingState message="Memuat peta Kota Digital 8 Zona..." />;

  return (
    <div className="space-y-4">
      {/* Top Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Lokasi Saat Ini
            </div>
            <div className="text-sm font-extrabold text-white">{zoneLabel}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-300">
            Gerak: <strong className="text-cyan-300">WASD / Panah</strong> · Interaksi:{' '}
            <strong className="text-amber-300">E</strong> / Klik NPC
          </span>

          <button
            onClick={() => {
              soundFx.muted = !muted;
              setMuted(!muted);
            }}
            className="rounded-lg border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:text-white"
            title={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <Link
            href="/missions"
            className="flex items-center gap-1.5 rounded-lg bg-amber-500/20 px-3 py-1.5 font-bold text-amber-300 hover:bg-amber-500/30"
          >
            <Compass className="h-4 w-4" />
            Papan Misi ({progress?.completedMissions.length ?? 0}/{missions.length})
          </Link>
        </div>
      </div>

      {/* Main Phaser Canvas + Minimap Sidebar */}
      <div className="grid gap-4 lg:grid-cols-4">
        <div className="relative lg:col-span-3">
          <PhaserCityCanvas
            initialX={progress?.posX ?? 220}
            initialY={progress?.posY ?? 280}
            jacketColor={user?.avatarConfig?.jacketColor ?? '#06b6d4'}
            unlockedAreas={progress?.unlockedAreas ?? ['networking-village', 'computer-laboratory']}
            completedMissions={progress?.completedMissions ?? []}
            onInteractNpc={(npc) => setDialogNpc(npc)}
            onZoneChanged={handleZoneChanged}
            onNearNpcChanged={setNearNpc}
            sceneRef={sceneRef}
          />

          {/* Touchscreen Controls for Mobile / Chromebook Touch */}
          <div className="mt-3 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-3 md:hidden">
            <div className="grid grid-cols-3 gap-1.5">
              <div />
              <button
                onPointerDown={() => sceneRef.current?.setTouchDirection(0, -1)}
                onPointerUp={() => sceneRef.current?.setTouchDirection(0, 0)}
                onPointerLeave={() => sceneRef.current?.setTouchDirection(0, 0)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-white active:bg-cyan-500"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <div />
              <button
                onPointerDown={() => sceneRef.current?.setTouchDirection(-1, 0)}
                onPointerUp={() => sceneRef.current?.setTouchDirection(0, 0)}
                onPointerLeave={() => sceneRef.current?.setTouchDirection(0, 0)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-white active:bg-cyan-500"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                onPointerDown={() => sceneRef.current?.setTouchDirection(0, 1)}
                onPointerUp={() => sceneRef.current?.setTouchDirection(0, 0)}
                onPointerLeave={() => sceneRef.current?.setTouchDirection(0, 0)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-white active:bg-cyan-500"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                onPointerDown={() => sceneRef.current?.setTouchDirection(1, 0)}
                onPointerUp={() => sceneRef.current?.setTouchDirection(0, 0)}
                onPointerLeave={() => sceneRef.current?.setTouchDirection(0, 0)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-white active:bg-cyan-500"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <button
              disabled={!nearNpc}
              onClick={() => sceneRef.current?.triggerInteract()}
              className="rounded-xl bg-amber-400 px-4 py-3 text-xs font-black text-slate-950 disabled:opacity-40"
            >
              [E] Bicara {nearNpc ? `(${nearNpc.name})` : ''}
            </button>
          </div>
        </div>

        {/* City Zone Map & Active Mission Tracker */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
            <h2 className="mb-3 text-xs font-black uppercase tracking-wider text-cyan-300">
              Peta 8 Wilayah Kota Digital
            </h2>
            <div className="space-y-1.5">
              {CITY_ZONES.map((z) => {
                const unlocked = (progress?.unlockedAreas ?? ['networking-village', 'computer-laboratory']).includes(
                  z.slug
                );
                return (
                  <div
                    key={z.slug}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                      unlocked ? 'bg-slate-950 text-slate-200' : 'bg-slate-950/40 text-slate-500'
                    }`}
                  >
                    <span>{z.name}</span>
                    <span
                      className={`text-[10px] font-bold ${
                        unlocked ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {unlocked ? 'TERBUKA' : `Lv.${z.levelRequired}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
            <h2 className="mb-2 text-xs font-black uppercase tracking-wider text-amber-300">
              Target Investigasi Aktif
            </h2>
            {nearNpc ? (
              <div className="space-y-2 text-xs">
                <p className="text-emerald-300">
                  Dekat dengan <strong>{nearNpc.name}</strong> ({nearNpc.role})
                </p>
                <button
                  onClick={() => setDialogNpc(nearNpc)}
                  className="w-full rounded-xl bg-amber-400 py-2 font-bold text-slate-950"
                >
                  Buka Dialog Misi (E)
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Arahkan karakter mendekati NPC bertanda seru kuning (!) atau klik langsung NPC di
                peta untuk menerima laporan gangguan jaringan.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* NPC Dialog & Mission Investigation Modal */}
      {dialogNpc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl border border-cyan-500/40 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">{dialogNpc.name}</h3>
                  <p className="text-xs text-cyan-300">{dialogNpc.role}</p>
                </div>
              </div>
              <button
                onClick={() => setDialogNpc(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeMission ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-amber-300">
                      Level {activeMission.levelNumber} · {activeMission.areaName}
                    </span>
                    <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300">
                      +{activeMission.xpReward} XP · +{activeMission.coinReward} Koin
                    </span>
                  </div>
                  <h4 className="mt-1 text-base font-bold text-white">{activeMission.title}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {activeMission.storyIntro}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Petunjuk Investigasi (Clues)
                  </div>
                  {activeMission.clues.map((c) => (
                    <div
                      key={c.clueOrder}
                      className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
                    >
                      <p className="text-slate-200">&ldquo;{c.dialogText}&rdquo;</p>
                      <p className="mt-1 text-[11px] text-cyan-300">Hint: {c.hintText}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap justify-end gap-3 pt-2">
                  <button
                    onClick={() => setDialogNpc(null)}
                    className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300"
                  >
                    Tutup
                  </button>
                  <Link
                    href={`/simulate?mission=${activeMission.id}&mode=${activeMission.simulationType}`}
                    className="flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-300"
                  >
                    <Cpu className="h-4 w-4" />
                    Mulai Simulasi & Investigasi
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-300">
                Belum ada laporan gangguan aktif di area ini.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
