'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BIOMES_3D,
  NETWORK_PROPS_3D,
  NPCS_3D,
  type Biome3D,
  type NetworkProp3D,
  type Npc3D,
} from '@/game3d/worldData';
import {
  createBiomeBuilding,
  createBlockyCharacter,
  createLowPolyTree,
  createSignboardOrProp,
  type CharacterRig,
} from '@/game3d/builders/meshFactories';
import { soundFx } from '@/game/audio/soundFx';

export interface ThreeCityController {
  teleportToBiome: (biomeSlug: string) => void;
  setTouchVector: (dx: number, dz: number) => void;
  triggerJump: () => void;
  triggerInteract: () => void;
}

interface FloatingTag {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  visible: boolean;
  kind: 'player' | 'npc' | 'prop';
  completed?: boolean;
}

interface ThreeCityCanvasProps {
  playerName: string;
  jacketColor: string;
  unlockedAreas: string[];
  completedMissions: string[];
  onInteractNpc: (npc: Npc3D) => void;
  onInspectProp: (prop: NetworkProp3D) => void;
  onBiomeChanged: (biome: Biome3D) => void;
  onNearTargetChanged: (target: { kind: 'npc'; item: Npc3D } | { kind: 'prop'; item: NetworkProp3D } | null) => void;
  controllerRef: React.MutableRefObject<ThreeCityController | null>;
}

export function ThreeCityCanvas({
  playerName,
  jacketColor,
  unlockedAreas,
  completedMissions,
  onInteractNpc,
  onInspectProp,
  onBiomeChanged,
  onNearTargetChanged,
  controllerRef,
}: ThreeCityCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [tags, setTags] = useState<FloatingTag[]>([]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BIOMES_3D[0].skyColor);
    scene.fog = new THREE.Fog(BIOMES_3D[0].fogColor, 38, 120);

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 220);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Bright daytime lighting (Hemisphere + Sun Directional)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x475569, 1.15);
    scene.add(hemiLight);
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
    sunLight.position.set(40, 70, 35);
    scene.add(sunLight);

    // Distant low-poly horizon mountains around the map
    const mountainMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 145;
      const h = 18 + (i % 4) * 8;
      const mt = new THREE.Mesh(new THREE.ConeGeometry(18, h, 5), mountainMat);
      mt.position.set(74 + Math.cos(angle) * dist, h / 2 - 2, 37 + Math.sin(angle) * dist);
      scene.add(mt);
    }

    // Create base ocean/connector plane + 5 vibrant biome islands + bridges
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 420),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(74, -0.35, 37);
    scene.add(sea);

    const colliders: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];

    // Bridges connecting biomes
    const bridgeMat = new THREE.MeshLambertMaterial({ color: 0x92400e });
    const bridges: [number, number, number, number][] = [
      [37, 0, 12, 6],
      [111, 0, 12, 6],
      [74, 37, 6, 12],
      [148, 37, 6, 12],
      [111, 74, 12, 6],
    ];
    for (const [bx, bz, bw, bd] of bridges) {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.5, bd), bridgeMat);
      bridge.position.set(bx, -0.1, bz);
      scene.add(bridge);
    }

    // Build 5 Biomes (grounds, buildings, trees, decorative booths)
    for (const biome of BIOMES_3D) {
      const island = new THREE.Mesh(
        new THREE.BoxGeometry(biome.radius * 2, 0.8, biome.radius * 2),
        new THREE.MeshLambertMaterial({ color: biome.groundColor })
      );
      island.position.set(biome.centerX, -0.4, biome.centerZ);
      scene.add(island);

      // Decorative walking path
      const pathMesh = new THREE.Mesh(
        new THREE.BoxGeometry(8, 0.06, 26),
        new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
      );
      pathMesh.position.set(biome.centerX, 0.03, biome.centerZ - 4);
      scene.add(pathMesh);

      // Main Building
      const { mesh: bMesh, collider } = createBiomeBuilding(
        biome.buildingStyle,
        biome.centerX,
        biome.centerZ - 17,
        biome.name
      );
      scene.add(bMesh);
      colliders.push(collider);

      // Low-poly trees/corals placed around perimeter
      const offsets: [number, number][] = [
        [-22, -20],
        [-24, -6],
        [-20, 12],
        [-14, 22],
        [18, -22],
        [24, -8],
        [22, 10],
        [16, 22],
      ];
      for (const [ox, oz] of offsets) {
        scene.add(createLowPolyTree(biome.treeStyle, biome.centerX + ox, biome.centerZ + oz));
      }
    }

    // Build Player Avatar (school/detective style like screenshot)
    const jacketNum = parseInt((jacketColor || '#ffffff').replace('#', ''), 16) || 0xffffff;
    const playerRig: CharacterRig = createBlockyCharacter({
      shirtColor: jacketNum,
      pantsColor: 0x991b1b,
      hairColor: 0x1e1b18,
      visorColor: 0x06b6d4,
    });
    playerRig.root.position.set(0, 0, 8);
    scene.add(playerRig.root);

    // Build NPCs & Interactive Network Props
    const npcEntries: { npc: Npc3D; rig: CharacterRig; hitbox: THREE.Mesh }[] = [];
    for (const npc of NPCS_3D) {
      const done = completedMissions.includes(npc.missionId);
      const rig = createBlockyCharacter({
        shirtColor: npc.shirtColor,
        pantsColor: npc.pantsColor,
        hairColor: npc.hairColor,
        hasHat: npc.hasHat,
        isNpc: true,
        completed: done,
      });
      rig.root.position.set(npc.x, 0, npc.z);

      // NPC booth table next to them
      const booth = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.1, 1.2),
        new THREE.MeshLambertMaterial({ color: 0x78350f })
      );
      booth.position.set(npc.x + 1.8, 0.55, npc.z);
      scene.add(booth);

      // Invisible larger click hitbox
      const hitbox = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 3.4, 2.4),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitbox.position.set(npc.x, 1.6, npc.z);
      hitbox.userData = { type: 'npc', npc };
      scene.add(rig.root, hitbox);
      npcEntries.push({ npc, rig, hitbox });
    }

    const propEntries: { prop: NetworkProp3D; mesh: THREE.Group; hitbox: THREE.Mesh }[] = [];
    for (const prop of NETWORK_PROPS_3D) {
      const mesh = createSignboardOrProp(prop.kind, prop.x, prop.z);
      const hitbox = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.8, 2.0),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitbox.position.set(prop.x, 1.3, prop.z);
      hitbox.userData = { type: 'prop', prop };
      scene.add(mesh, hitbox);
      propEntries.push({ prop, mesh, hitbox });
    }

    // Input & Camera State
    const keysDown = new Set<string>();
    let touchVec = { dx: 0, dz: 0 };
    let camYaw = 0; // behind player looking toward -Z
    let camPitch = 0.38;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let velocityY = 0;
    let isGrounded = true;
    let walkPhase = 0;
    let currentBiomeSlug = '';
    let nearTarget: { kind: 'npc'; item: Npc3D } | { kind: 'prop'; item: NetworkProp3D } | null = null;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      const code = e.code;
      keysDown.add(code);
      if (code === 'Space' && isGrounded) {
        velocityY = 8.5;
        isGrounded = false;
        soundFx.playTone(420, 0.06, 'sine', 0.04);
      }
      if (code === 'KeyE' && nearTarget) {
        soundFx.playInteract();
        if (nearTarget.kind === 'npc') onInteractNpc(nearTarget.item);
        else onInspectProp(nearTarget.item);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      camYaw -= dx * 0.006;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.004, 0.16, 0.85);
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - lastPointerX, e.clientY - lastPointerY);
      isDragging = false;
      if (moved < 6) {
        // Click raycast on NPCs or props
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const targets = [
          ...npcEntries.map((n) => n.hitbox),
          ...propEntries.map((p) => p.hitbox),
        ];
        const hits = raycaster.intersectObjects(targets, false);
        if (hits.length > 0) {
          const ud = hits[0].object.userData;
          soundFx.playInteract();
          if (ud.type === 'npc') onInteractNpc(ud.npc);
          else if (ud.type === 'prop') onInspectProp(ud.prop);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    controllerRef.current = {
      teleportToBiome: (biomeSlug: string) => {
        const b = BIOMES_3D.find((item) => item.slug === biomeSlug);
        if (!b) return;
        playerRig.root.position.set(b.centerX, 0, b.centerZ + 8);
        camYaw = 0;
        soundFx.playInteract();
      },
      setTouchVector: (dx: number, dz: number) => {
        touchVec = { dx, dz };
      },
      triggerJump: () => {
        if (isGrounded) {
          velocityY = 8.5;
          isGrounded = false;
        }
      },
      triggerInteract: () => {
        if (!nearTarget) return;
        soundFx.playInteract();
        if (nearTarget.kind === 'npc') onInteractNpc(nearTarget.item);
        else onInspectProp(nearTarget.item);
      },
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let animId = 0;
    let lastTime = performance.now();
    let tagFrame = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Camera keyboard rotate (Q / R)
      if (keysDown.has('KeyQ')) camYaw += 1.8 * dt;
      if (keysDown.has('KeyR')) camYaw -= 1.8 * dt;

      // Movement vector relative to camera yaw
      let moveX = touchVec.dx;
      let moveZ = touchVec.dz;
      if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) moveZ -= 1;
      if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) moveZ += 1;
      if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) moveX -= 1;
      if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) moveX += 1;

      const moving = moveX !== 0 || moveZ !== 0;
      if (moving) {
        const len = Math.hypot(moveX, moveZ);
        const nx = moveX / len;
        const nz = moveZ / len;
        const cos = Math.cos(camYaw);
        const sin = Math.sin(camYaw);
        const worldDx = nx * cos + nz * sin;
        const worldDz = -nx * sin + nz * cos;
        const speed = 13.5 * dt;

        const nextX = THREE.MathUtils.clamp(playerRig.root.position.x + worldDx * speed, -32, 180);
        const nextZ = THREE.MathUtils.clamp(playerRig.root.position.z + worldDz * speed, -32, 106);

        const hitX = colliders.some(
          (c) =>
            nextX > c.minX &&
            nextX < c.maxX &&
            playerRig.root.position.z > c.minZ &&
            playerRig.root.position.z < c.maxZ
        );
        if (!hitX) playerRig.root.position.x = nextX;

        const hitZ = colliders.some(
          (c) =>
            playerRig.root.position.x > c.minX &&
            playerRig.root.position.x < c.maxX &&
            nextZ > c.minZ &&
            nextZ < c.maxZ
        );
        if (!hitZ) playerRig.root.position.z = nextZ;

        // Rotate character toward movement direction (local -Z is forward)
        playerRig.root.rotation.y = Math.atan2(-worldDx, -worldDz);

        // Arm/Leg walk cycle
        walkPhase += dt * 11;
        const swing = Math.sin(walkPhase) * 0.65;
        playerRig.leftLeg.rotation.x = swing;
        playerRig.rightLeg.rotation.x = -swing;
        playerRig.leftArm.rotation.x = -swing * 0.8;
        playerRig.rightArm.rotation.x = swing * 0.8;
      } else {
        playerRig.leftLeg.rotation.x = 0;
        playerRig.rightLeg.rotation.x = 0;
        playerRig.leftArm.rotation.x = 0;
        playerRig.rightArm.rotation.x = 0;
      }

      // Vertical jump physics
      if (!isGrounded) {
        velocityY -= 22 * dt;
        playerRig.root.position.y += velocityY * dt;
        if (playerRig.root.position.y <= 0) {
          playerRig.root.position.y = 0;
          velocityY = 0;
          isGrounded = true;
        }
      }

      // Bobbing NPC exclamation markers
      for (const entry of npcEntries) {
        if (entry.rig.marker) {
          entry.rig.marker.position.y = 2.85 + Math.sin(now * 0.004) * 0.14;
          entry.rig.marker.rotation.y += dt * 1.4;
        }
      }

      // Update Third-Person Camera behind player
      const camDist = 11.5;
      const targetLook = new THREE.Vector3(
        playerRig.root.position.x,
        playerRig.root.position.y + 1.8,
        playerRig.root.position.z
      );
      const desiredCamPos = new THREE.Vector3(
        targetLook.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        targetLook.y + Math.sin(camPitch) * camDist,
        targetLook.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
      );
      camera.position.lerp(desiredCamPos, 0.14);
      camera.lookAt(targetLook);

      // Detect active biome and smoothly transition sky/fog
      let closestBiome = BIOMES_3D[0];
      let bestBiomeDist = Infinity;
      for (const b of BIOMES_3D) {
        const d = Math.hypot(
          playerRig.root.position.x - b.centerX,
          playerRig.root.position.z - b.centerZ
        );
        if (d < bestBiomeDist) {
          bestBiomeDist = d;
          closestBiome = b;
        }
      }
      if (closestBiome.slug !== currentBiomeSlug) {
        currentBiomeSlug = closestBiome.slug;
        onBiomeChanged(closestBiome);
      }
      (scene.background as THREE.Color).lerp(new THREE.Color(closestBiome.skyColor), 0.05);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.lerp(new THREE.Color(closestBiome.fogColor), 0.05);
      }

      // Detect nearest NPC or interactive Prop within 5.2 units
      let nextTarget: { kind: 'npc'; item: Npc3D } | { kind: 'prop'; item: NetworkProp3D } | null = null;
      let minDist = 5.2;
      for (const { npc } of npcEntries) {
        const d = Math.hypot(playerRig.root.position.x - npc.x, playerRig.root.position.z - npc.z);
        if (d < minDist) {
          minDist = d;
          nextTarget = { kind: 'npc', item: npc };
        }
      }
      for (const { prop } of propEntries) {
        const d = Math.hypot(playerRig.root.position.x - prop.x, playerRig.root.position.z - prop.z);
        if (d < minDist) {
          minDist = d;
          nextTarget = { kind: 'prop', item: prop };
        }
      }
      if (nextTarget?.item.id !== nearTarget?.item.id) {
        nearTarget = nextTarget;
        onNearTargetChanged(nextTarget);
      }

      renderer.render(scene, camera);

      // Update projected 2D screen labels every 2 frames to keep React light on Chromebooks
      tagFrame += 1;
      if (tagFrame % 2 === 0) {
        const cw = container.clientWidth || 960;
        const ch = container.clientHeight || 540;
        const project = (wx: number, wy: number, wz: number) => {
          const v = new THREE.Vector3(wx, wy, wz);
          v.project(camera);
          return {
            x: (v.x * 0.5 + 0.5) * cw,
            y: (-v.y * 0.5 + 0.5) * ch,
            visible: v.z < 1 && v.x > -1.05 && v.x < 1.05 && v.y > -1.05 && v.y < 1.05,
          };
        };

        const nextTags: FloatingTag[] = [];
        const pPos = project(
          playerRig.root.position.x,
          playerRig.root.position.y + 2.75,
          playerRig.root.position.z
        );
        nextTags.push({
          id: 'player',
          label: playerName || 'Detektif',
          x: pPos.x,
          y: pPos.y,
          visible: pPos.visible,
          kind: 'player',
        });

        for (const { npc } of npcEntries) {
          const dist = Math.hypot(playerRig.root.position.x - npc.x, playerRig.root.position.z - npc.z);
          if (dist > 45) continue;
          const pos = project(npc.x, 2.5, npc.z);
          nextTags.push({
            id: npc.id,
            label: npc.name,
            sublabel: npc.role,
            x: pos.x,
            y: pos.y,
            visible: pos.visible,
            kind: 'npc',
            completed: completedMissions.includes(npc.missionId),
          });
        }

        for (const { prop } of propEntries) {
          const dist = Math.hypot(playerRig.root.position.x - prop.x, playerRig.root.position.z - prop.z);
          if (dist > 34) continue;
          const pos = project(prop.x, 2.8, prop.z);
          nextTags.push({
            id: prop.id,
            label: prop.label,
            x: pos.x,
            y: pos.y,
            visible: pos.visible,
            kind: 'prop',
          });
        }

        setTags(nextTags);
      }
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      controllerRef.current = null;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jacketColor, unlockedAreas.join(','), completedMissions.join(','), playerName]);

  return (
    <div className="relative h-[540px] w-full overflow-hidden rounded-3xl border border-cyan-500/30 bg-sky-950 shadow-2xl select-none">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Projected 3D Floating Nameplates (Zuperverse-style crisp dark pills) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {tags.map((tag) => {
          if (!tag.visible) return null;
          return (
            <div
              key={tag.id}
              style={{ left: tag.x, top: tag.y }}
              className="absolute -translate-x-1/2 -translate-y-full"
            >
              {tag.kind === 'player' && (
                <div className="rounded-md bg-slate-950/85 px-2.5 py-0.5 text-[11px] font-bold text-white shadow ring-1 ring-white/20">
                  {tag.label}
                </div>
              )}
              {tag.kind === 'npc' && (
                <div className="flex flex-col items-center gap-0.5">
                  <div
                    className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold text-white shadow ${
                      tag.completed
                        ? 'bg-emerald-600/90 ring-1 ring-emerald-300/60'
                        : 'bg-rose-600/90 ring-1 ring-amber-300/70'
                    }`}
                  >
                    {tag.label}
                  </div>
                </div>
              )}
              {tag.kind === 'prop' && (
                <div className="rounded-md bg-amber-950/85 px-2 py-0.5 text-[10px] font-semibold text-amber-200 shadow ring-1 ring-amber-400/40">
                  {tag.label}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
