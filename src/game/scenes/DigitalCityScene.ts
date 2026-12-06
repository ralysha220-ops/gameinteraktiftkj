import * as Phaser from 'phaser';
import {
  CITY_BUILDINGS,
  CITY_NPCS,
  CITY_ZONES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type CityNpc,
} from '@/game/data/cityMapData';
import { soundFx } from '@/game/audio/soundFx';

export interface SceneCallbacks {
  initialX: number;
  initialY: number;
  jacketColor: string;
  unlockedAreas: string[];
  completedMissions: string[];
  onInteractNpc: (npc: CityNpc) => void;
  onZoneChanged: (zoneSlug: string, zoneName: string, x: number, y: number) => void;
  onNearNpcChanged: (npc: CityNpc | null) => void;
}

export class DigitalCityScene extends Phaser.Scene {
  private callbacks: SceneCallbacks;
  private player!: Phaser.GameObjects.Container;
  private playerBody!: Phaser.GameObjects.Rectangle;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
  };
  private npcSprites: { npc: CityNpc; container: Phaser.GameObjects.Container; marker: Phaser.GameObjects.Arc }[] = [];
  private buildingColliders: Phaser.Geom.Rectangle[] = [];
  private promptBadge!: Phaser.GameObjects.Text;
  private nearNpc: CityNpc | null = null;
  private currentZoneSlug = '';
  private touchMove = { dx: 0, dy: 0 };
  private stepTimer = 0;

  constructor(callbacks: SceneCallbacks) {
    super({ key: 'DigitalCityScene' });
    this.callbacks = callbacks;
  }

  setTouchDirection(dx: number, dy: number) {
    this.touchMove = { dx, dy };
  }

  triggerInteract() {
    if (this.nearNpc) {
      soundFx.playInteract();
      this.callbacks.onInteractNpc(this.nearNpc);
    }
  }

  create() {
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Draw Digital City Grid & Roads
    const g = this.add.graphics();
    g.fillStyle(0x060b16, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Horizontal & Vertical main roads connecting all 8 zones
    g.fillStyle(0x131e33, 1);
    g.fillRect(0, 446, WORLD_WIDTH, 48);
    g.fillRect(398, 0, 24, WORLD_HEIGHT);
    g.fillRect(1018, 0, 24, WORLD_HEIGHT);

    // Road dashed centerlines
    g.lineStyle(2, 0x334155, 0.9);
    for (let x = 20; x < WORLD_WIDTH; x += 40) {
      g.lineBetween(x, 470, x + 20, 470);
    }

    // Render 8 City Zones
    for (const zone of CITY_ZONES) {
      const unlocked = this.callbacks.unlockedAreas.includes(zone.slug);
      g.fillStyle(zone.color, unlocked ? 0.92 : 0.45);
      g.fillRoundedRect(zone.x, zone.y, zone.w, zone.h, 16);
      g.lineStyle(2, unlocked ? Phaser.Display.Color.HexStringToColor(zone.accent).color : 0x334155, 0.85);
      g.strokeRoundedRect(zone.x, zone.y, zone.w, zone.h, 16);

      this.add.text(zone.x + 14, zone.y + 12, unlocked ? zone.name : `${zone.name} (Terkunci)`, {
        fontSize: '13px',
        fontStyle: 'bold',
        color: unlocked ? zone.accent : '#64748b',
        backgroundColor: '#020617aa',
        padding: { x: 8, y: 4 },
      });
    }

    // Render Low-Poly 2.5D Buildings with roof bevel & collision boxes
    this.buildingColliders = [];
    for (const b of CITY_BUILDINGS) {
      // Drop shadow
      g.fillStyle(0x020617, 0.55);
      g.fillRoundedRect(b.x + 6, b.y + 10, b.w, b.h, 10);
      // Wall
      g.fillStyle(b.wallColor, 1);
      g.fillRoundedRect(b.x, b.y + 14, b.w, b.h - 14, 8);
      // Low-poly angled roof
      g.fillStyle(b.roofColor, 0.92);
      g.fillRoundedRect(b.x, b.y, b.w, b.h - 26, 8);
      // Glowing server/window dots
      g.fillStyle(0xe2e8f0, 0.75);
      for (let wx = b.x + 14; wx < b.x + b.w - 16; wx += 22) {
        g.fillRect(wx, b.y + b.h - 22, 10, 8);
      }

      this.add
        .text(b.x + b.w / 2, b.y + (b.h - 26) / 2, b.name, {
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#020617',
        })
        .setOrigin(0.5);

      this.buildingColliders.push(new Phaser.Geom.Rectangle(b.x, b.y, b.w, b.h));
    }

    // Render NPCs & Mission Markers
    this.npcSprites = [];
    for (const npc of CITY_NPCS) {
      const completed = this.callbacks.completedMissions.includes(npc.missionId);
      const container = this.add.container(npc.x, npc.y);

      const shadow = this.add.ellipse(0, 18, 28, 10, 0x000000, 0.5);
      const body = this.add.rectangle(0, 0, 24, 28, npc.color).setStrokeStyle(2, 0xffffff);
      const head = this.add.circle(0, -18, 10, 0xfde68a).setStrokeStyle(2, 0x0f172a);
      const marker = this.add.circle(0, -38, 7, completed ? 0x10b981 : 0xf59e0b);
      const label = this.add
        .text(0, 28, npc.name, {
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#f8fafc',
          backgroundColor: '#0f172acc',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5);

      container.add([shadow, body, head, marker, label]);
      container.setInteractive(new Phaser.Geom.Rectangle(-24, -36, 48, 72), Phaser.Geom.Rectangle.Contains);
      container.on('pointerdown', () => {
        soundFx.playInteract();
        this.callbacks.onInteractNpc(npc);
      });

      this.tweens.add({
        targets: marker,
        y: -44,
        duration: 750,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      this.npcSprites.push({ npc, container, marker });
    }

    // Create Player Character
    const jacketHex = Phaser.Display.Color.HexStringToColor(this.callbacks.jacketColor || '#06b6d4').color;
    this.player = this.add.container(this.callbacks.initialX, this.callbacks.initialY);
    const pShadow = this.add.ellipse(0, 18, 28, 10, 0x000000, 0.55);
    this.playerBody = this.add.rectangle(0, 0, 24, 28, jacketHex).setStrokeStyle(2, 0xffffff);
    const pHead = this.add.circle(0, -18, 10, 0xfef3c7).setStrokeStyle(2, 0x0f172a);
    const pVisor = this.add.rectangle(0, -18, 14, 5, 0x22d3ee);
    const pTag = this.add
      .text(0, 28, 'Detektif (Anda)', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#22d3ee',
        backgroundColor: '#020617dd',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5);

    this.player.add([pShadow, this.playerBody, pHead, pVisor, pTag]);
    this.player.setDepth(10);

    // Floating interaction prompt
    this.promptBadge = this.add
      .text(0, 0, '[E] Bicara / Investigasi', {
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#020617',
        backgroundColor: '#fbbf24',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setVisible(false);

    // Camera follow
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // Input setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      };
    }
  }

  update(_time: number, delta: number) {
    if (!this.player) return;

    let vx = this.touchMove.dx;
    let vy = this.touchMove.dy;

    if (this.cursors && this.keys) {
      if (this.cursors.left.isDown || this.keys.A.isDown) vx = -1;
      else if (this.cursors.right.isDown || this.keys.D.isDown) vx = 1;

      if (this.cursors.up.isDown || this.keys.W.isDown) vy = -1;
      else if (this.cursors.down.isDown || this.keys.S.isDown) vy = 1;

      if (Phaser.Input.Keyboard.JustDown(this.keys.E) && this.nearNpc) {
        this.triggerInteract();
      }
    }

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const speed = 240 * (delta / 1000);
      const nextX = Phaser.Math.Clamp(this.player.x + (vx / len) * speed, 28, WORLD_WIDTH - 28);
      const nextY = Phaser.Math.Clamp(this.player.y + (vy / len) * speed, 36, WORLD_HEIGHT - 28);

      // Simple AABB collision check against buildings
      const playerRectX = new Phaser.Geom.Rectangle(nextX - 12, this.player.y - 12, 24, 24);
      const hitX = this.buildingColliders.some((b) => Phaser.Geom.Intersects.RectangleToRectangle(playerRectX, b));
      if (!hitX) this.player.x = nextX;

      const playerRectY = new Phaser.Geom.Rectangle(this.player.x - 12, nextY - 12, 24, 24);
      const hitY = this.buildingColliders.some((b) => Phaser.Geom.Intersects.RectangleToRectangle(playerRectY, b));
      if (!hitY) this.player.y = nextY;

      // Walking bob animation
      this.stepTimer += delta * 0.015;
      this.playerBody.y = Math.sin(this.stepTimer) * 2.5;
    } else {
      this.playerBody.y = 0;
    }

    // Zone detection
    const zone = CITY_ZONES.find(
      (z) =>
        this.player.x >= z.x &&
        this.player.x <= z.x + z.w &&
        this.player.y >= z.y &&
        this.player.y <= z.y + z.h
    );
    if (zone && zone.slug !== this.currentZoneSlug) {
      this.currentZoneSlug = zone.slug;
      this.callbacks.onZoneChanged(zone.slug, zone.name, this.player.x, this.player.y);
    }

    // Nearby NPC detection (within 75px)
    let closest: CityNpc | null = null;
    let bestDist = 75;
    for (const item of this.npcSprites) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.npc.x, item.npc.y);
      if (d < bestDist) {
        bestDist = d;
        closest = item.npc;
      }
    }

    if (closest?.id !== this.nearNpc?.id) {
      this.nearNpc = closest;
      this.callbacks.onNearNpcChanged(closest);
    }

    if (closest) {
      this.promptBadge.setPosition(closest.x, closest.y - 62);
      this.promptBadge.setVisible(true);
    } else {
      this.promptBadge.setVisible(false);
    }
  }
}
