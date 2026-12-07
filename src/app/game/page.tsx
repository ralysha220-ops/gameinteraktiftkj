'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Backpack,
  Coins,
  Compass,
  Cpu,
  Globe,
  Info,
  MapPin,
  MessageSquare,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PhaserCityCanvas } from '@/components/game/PhaserCityCanvas';
import { ThreeCityCanvas, type ThreeCityController } from '@/components/game/ThreeCityCanvas';
import { LoadingState } from '@/components/ui/StatePanel';
import { type CityNpc } from '@/game/data/cityMapData';
import type { DigitalCityScene } from '@/game/scenes/DigitalCityScene';
import { BIOMES_3D, type Biome3D, type NetworkProp3D, type Npc3D } from '@/game3d/worldData';
import { soundFx } from '@/game/audio/soundFx';
import type { Mission, PlayerProgress, UserProfile } from '@/types';

export default function GameWorldPage() {
  const phaserSceneRef = useRef<DigitalCityScene | null>(null);
  const threeCtrlRef = useRef<ThreeCityController | null>(null);

  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [missions, setMissions] = useState<Mission[]>([]);

  const [activeBiome, setActiveBiome] = useState<Biome3D>(BIOMES_3D[0]);
  const [nearTarget, setNearTarget] = useState<
    { kind: 'npc'; item: Npc3D } | { kind: 'prop'; item: NetworkProp3D } | null
  >(null);
  const [nearNpc2d, setNearNpc2d] = useState<CityNpc | null>(null);

  const [dialogMissionId, setDialogMissionId] = useState<string | null>(null);
  const [dialogSpeaker, setDialogSpeaker] = useState<{ name: string; role: string } | null>(null);
  const [inspectedProp, setInspectedProp] = useState<NetworkProp3D | null>(null);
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

  const handleZoneChanged2d = useCallback(
    (slug: string, name: string, x: number, y: number) => {
      const matched = BIOMES_3D.find((b) => b.slug === slug);
      if (matched) setActiveBiome(matched);
      else setActiveBiome((prev) => ({ ...prev, slug, name }));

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

  const handleBiomeChanged3d = useCallback(
    (biome: Biome3D) => {
      setActiveBiome(biome);
      if (user) {
        fetch('/api/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ position: { area: biome.slug, x: 300, y: 260 } }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const openNpcDialog = useCallback((npc: { name: string; role: string; missionId: string }) => {
    setDialogSpeaker({ name: npc.name, role: npc.role });
    setDialogMissionId(npc.missionId);
  }, []);

  const activeMission = dialogMissionId
    ? missions.find((m) => m.id === dialogMissionId) ?? null
    : null;

  if (loading) return <LoadingState message="Memuat Dunia Petualangan 3D Kota Digital..." />;

  const unlockedAreas = progress?.unlockedAreas ?? ['networking-village', 'computer-laboratory'];
  const completedMissions = progress?.completedMissions ?? [];

  return (
    <div className="space-y-4">
      {/* Game Viewport with Zuperverse-style Floating HUD Overlay */}
      <div className="relative">
        {viewMode === '3d' ? (
          <ThreeCityCanvas
            playerName={user?.fullName.split(' ')[0] ?? 'Detektif'}
            jacketColor={user?.avatarConfig?.jacketColor ?? '#ffffff'}
            unlockedAreas={unlockedAreas}
            completedMissions={completedMissions}
            onInteractNpc={(npc) => openNpcDialog(npc)}
            onInspectProp={(prop) => setInspectedProp(prop)}
            onBiomeChanged={handleBiomeChanged3d}
            onNearTargetChanged={setNearTarget}
            controllerRef={threeCtrlRef}
          />
        ) : (
          <PhaserCityCanvas
            initialX={progress?.posX ?? 220}
            initialY={progress?.posY ?? 280}
            jacketColor={user?.avatarConfig?.jacketColor ?? '#06b6d4'}
            unlockedAreas={unlockedAreas}
            completedMissions={completedMissions}
            onInteractNpc={(npc) => openNpcDialog(npc)}
            onZoneChanged={handleZoneChanged2d}
            onNearNpcChanged={setNearNpc2d}
            sceneRef={phaserSceneRef}
          />
        )}

        {/* Top-Center Welcome / Mission Banner (matching Zuperverse top dark pill) */}
        <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center px-4">
          <div className="rounded-full bg-slate-950/85 px-4 py-1.5 text-center text-xs font-semibold text-white shadow-lg ring-1 ring-white/15 backdrop-blur-sm">
            {activeBiome.welcomeBanner}
          </div>
        </div>

        {/* Top-Left Zone & View Switcher Pill */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 rounded-xl bg-slate-950/85 px-3 py-1.5 text-xs text-white shadow-lg ring-1 ring-white/15 backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            <div>
              <div className="font-bold leading-tight">{activeBiome.name}</div>
              <div className="text-[10px] text-cyan-300">{activeBiome.subtitle}</div>
            </div>
          </div>

          <div className="flex gap-1">
            <button
              onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
              className="flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-cyan-300 ring-1 ring-cyan-400/40 hover:bg-slate-900"
            >
              <Globe className="h-3 w-3" />
              {viewMode === '3d' ? 'Peta 2D' : 'Mode 3D'}
            </button>
            <Link
              href="/missions"
              className="flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/40 hover:bg-slate-900"
            >
              <Compass className="h-3 w-3" />
              {completedMissions.length}/{missions.length} Misi
            </Link>
          </div>
        </div>

        {/* Top-Right Coins, XP & Quick Icon Buttons */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <div className="hidden items-center gap-2.5 rounded-xl bg-slate-950/85 px-3 py-1.5 text-xs font-bold shadow-lg ring-1 ring-white/15 sm:flex">
            <span className="flex items-center gap-1 text-amber-300">
              <Coins className="h-3.5 w-3.5" /> {progress?.coins ?? 0}
            </span>
            <span className="flex items-center gap-1 text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" /> {progress?.xp ?? 0} XP
            </span>
          </div>

          <Link
            href="/character"
            title="Avatar & Inventory"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-950/85 text-amber-300 ring-1 ring-white/15 hover:bg-slate-900"
          >
            <Backpack className="h-4 w-4" />
          </Link>

          <button
            onClick={() => {
              soundFx.muted = !muted;
              setMuted(!muted);
            }}
            title={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-950/85 text-slate-200 ring-1 ring-white/15 hover:bg-slate-900"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>

        {/* Interactive Nearby Prompt (Bottom-Center above bar) */}
        {(nearTarget || nearNpc2d) && (
          <div className="absolute bottom-14 inset-x-0 flex justify-center px-4">
            <button
              onClick={() => {
                if (viewMode === '3d') threeCtrlRef.current?.triggerInteract();
                else phaserSceneRef.current?.triggerInteract();
              }}
              className="animate-bounce rounded-full bg-amber-400 px-4 py-1.5 text-xs font-black text-slate-950 shadow-xl"
            >
              [E] / Klik:{' '}
              {nearTarget
                ? nearTarget.kind === 'npc'
                  ? `Bicara dengan ${nearTarget.item.name}`
                  : `Periksa ${nearTarget.item.label}`
                : `Bicara dengan ${nearNpc2d?.name}`}
            </button>
          </div>
        )}

        {/* Bottom-Center Controls Hint Pill */}
        <div className="pointer-events-none absolute bottom-3 inset-x-0 hidden justify-center px-4 md:flex">
          <div className="rounded-full bg-slate-950/85 px-4 py-1 text-[11px] text-slate-200 ring-1 ring-white/15">
            <strong className="text-cyan-300">WASD / Panah</strong>: Gerak ·{' '}
            <strong className="text-cyan-300">Drag Mouse / Q-R</strong>: Putar Kamera ·{' '}
            <strong className="text-amber-300">Spasi</strong>: Lompat ·{' '}
            <strong className="text-emerald-300">E / Klik NPC</strong>: Interaksi
          </div>
        </div>
      </div>

      {/* Biome Quick-Travel Bar (Zuperverse-style colorful world pills) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400">Jelajahi Wilayah:</span>
          {BIOMES_3D.map((b) => {
            const isActive = activeBiome.slug === b.slug;
            const isUnlocked = b.level === 1 || unlockedAreas.includes(b.slug);
            return (
              <button
                key={b.slug}
                onClick={() => {
                  if (viewMode === '2d') setViewMode('3d');
                  setTimeout(() => threeCtrlRef.current?.teleportToBiome(b.slug), 50);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                    : isUnlocked
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.level}. {b.name} {!isUnlocked && '🔒'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Touchscreen Virtual D-Pad for Mobile / Tablet */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-3 md:hidden">
        <div className="grid grid-cols-3 gap-1.5">
          <div />
          <button
            onPointerDown={() => {
              threeCtrlRef.current?.setTouchVector(0, -1);
              phaserSceneRef.current?.setTouchDirection(0, -1);
            }}
            onPointerUp={() => {
              threeCtrlRef.current?.setTouchVector(0, 0);
              phaserSceneRef.current?.setTouchDirection(0, 0);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white active:bg-cyan-500"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <div />
          <button
            onPointerDown={() => {
              threeCtrlRef.current?.setTouchVector(-1, 0);
              phaserSceneRef.current?.setTouchDirection(-1, 0);
            }}
            onPointerUp={() => {
              threeCtrlRef.current?.setTouchVector(0, 0);
              phaserSceneRef.current?.setTouchDirection(0, 0);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white active:bg-cyan-500"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            onPointerDown={() => {
              threeCtrlRef.current?.setTouchVector(0, 1);
              phaserSceneRef.current?.setTouchDirection(0, 1);
            }}
            onPointerUp={() => {
              threeCtrlRef.current?.setTouchVector(0, 0);
              phaserSceneRef.current?.setTouchDirection(0, 0);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white active:bg-cyan-500"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            onPointerDown={() => {
              threeCtrlRef.current?.setTouchVector(1, 0);
              phaserSceneRef.current?.setTouchDirection(1, 0);
            }}
            onPointerUp={() => {
              threeCtrlRef.current?.setTouchVector(0, 0);
              phaserSceneRef.current?.setTouchDirection(0, 0);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white active:bg-cyan-500"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => threeCtrlRef.current?.triggerJump()}
            className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-black text-slate-950"
          >
            Lompat
          </button>
          <button
            disabled={!nearTarget && !nearNpc2d}
            onClick={() => {
              threeCtrlRef.current?.triggerInteract();
              phaserSceneRef.current?.triggerInteract();
            }}
            className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 disabled:opacity-40"
          >
            [E] Interaksi
          </button>
        </div>
      </div>

      {/* NPC Dialog & Mission Investigation Modal */}
      {dialogSpeaker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl border border-cyan-500/40 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">{dialogSpeaker.name}</h3>
                  <p className="text-xs text-cyan-300">{dialogSpeaker.role}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setDialogSpeaker(null);
                  setDialogMissionId(null);
                }}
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
                    onClick={() => {
                      setDialogSpeaker(null);
                      setDialogMissionId(null);
                    }}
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
              <p className="text-sm text-slate-300">Belum ada laporan gangguan aktif.</p>
            )}
          </div>
        </div>
      )}

      {/* 3D Network Prop Inspection Modal */}
      {inspectedProp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-amber-500/40 bg-slate-900 p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm">
                <Info className="h-5 w-5" />
                {inspectedProp.label}
              </div>
              <button
                onClick={() => setInspectedProp(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-200">{inspectedProp.tip}</p>
            <div className="flex justify-end">
              <button
                onClick={() => setInspectedProp(null)}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
