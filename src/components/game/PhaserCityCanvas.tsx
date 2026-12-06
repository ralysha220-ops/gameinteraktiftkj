'use client';

import React, { useEffect, useRef } from 'react';
import type { CityNpc } from '@/game/data/cityMapData';
import type { DigitalCityScene } from '@/game/scenes/DigitalCityScene';

interface PhaserCityCanvasProps {
  initialX: number;
  initialY: number;
  jacketColor: string;
  unlockedAreas: string[];
  completedMissions: string[];
  onInteractNpc: (npc: CityNpc) => void;
  onZoneChanged: (slug: string, name: string, x: number, y: number) => void;
  onNearNpcChanged: (npc: CityNpc | null) => void;
  sceneRef: React.MutableRefObject<DigitalCityScene | null>;
}

export function PhaserCityCanvas({
  initialX,
  initialY,
  jacketColor,
  unlockedAreas,
  completedMissions,
  onInteractNpc,
  onZoneChanged,
  onNearNpcChanged,
  sceneRef,
}: PhaserCityCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: import('phaser').Game | null = null;
    let mounted = true;

    (async () => {
      const Phaser = await import('phaser');
      const { DigitalCityScene } = await import('@/game/scenes/DigitalCityScene');
      if (!mounted || !containerRef.current) return;

      const scene = new DigitalCityScene({
        initialX,
        initialY,
        jacketColor,
        unlockedAreas,
        completedMissions,
        onInteractNpc,
        onZoneChanged,
        onNearNpcChanged,
      });
      sceneRef.current = scene;

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        width: 960,
        height: 540,
        backgroundColor: '#060b16',
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        scene: [scene],
      });
    })();

    return () => {
      mounted = false;
      sceneRef.current = null;
      game?.destroy(true);
    };
    // Re-init only when mission/area unlocks change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlockedAreas.join(','), completedMissions.join(','), jacketColor]);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-950 shadow-2xl"
    />
  );
}
