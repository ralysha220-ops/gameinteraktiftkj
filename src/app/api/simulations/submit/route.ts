import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth/session';
import { mutateLocalDb } from '@/lib/db/localStore';
import { validateIpConfiguration } from '@/lib/network/ipv4';
import { validateTopologyGraph, type TopologyLink, type TopologyNode } from '@/lib/network/topologyValidator';
import {
  calculateLevelFromXp,
  computeUnlockedAreas,
  evaluateNewAchievements,
} from '@/lib/gamification/rewardEngine';

const SimSubmitSchema = z.object({
  missionId: z.string().min(1),
  simulationType: z.enum(['device_id', 'assembly', 'ip_config', 'troubleshooting', 'cli', 'topology']),
  timeSpentSec: z.number().int().min(1).max(3600),
  payload: z.record(z.unknown()),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = SimSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Payload simulasi tidak valid.' }, { status: 400 });
  }

  const { missionId, simulationType, timeSpentSec, payload } = parsed.data;

  // Evaluate simulation deterministically on the server
  let isSuccess = false;
  let scorePercent = 0;
  let errorsDetected: string[] = [];
  let feedback = '';

  if (simulationType === 'device_id') {
    const answers = (payload.answers ?? {}) as Record<string, string>;
    const expected: Record<string, string> = {
      router: 'layer3-routing',
      switch: 'layer2-mac',
      hub: 'layer1-broadcast',
      ap: 'wireless-bridge',
      fiber: 'long-distance-light',
    };
    let correct = 0;
    const total = Object.keys(expected).length;
    for (const [device, role] of Object.entries(expected)) {
      if (answers[device] === role) correct += 1;
      else errorsDetected.push(`Fungsi perangkat ${device.toUpperCase()} belum tepat.`);
    }
    scorePercent = Math.round((correct / total) * 100);
    isSuccess = scorePercent >= 80;
    feedback = isSuccess
      ? 'Semua perangkat inti jaringan berhasil diidentifikasi!'
      : 'Periksa kembali perbedaan fungsi Switch (MAC), Router (IP), dan media Fiber Optic.';
  } else if (simulationType === 'assembly') {
    const steps = (payload.connections ?? []) as string[];
    const required = ['pc-to-switch', 'switch-to-router', 'router-to-isp', 'fiber-backbone'];
    const missing = required.filter((r) => !steps.includes(r));
    errorsDetected = missing.map((m) => `Koneksi wajib belum terpasang: ${m}`);
    scorePercent = Math.round(((required.length - missing.length) / required.length) * 100);
    isSuccess = missing.length === 0;
    feedback = isSuccess
      ? 'Perakitan fisik jaringan Lab -> Switch -> Router -> ISP berhasil dan link aktif!'
      : 'Rangkaian kabel belum lengkap atau urutan koneksi belum valid.';
  } else if (simulationType === 'ip_config') {
    const res = validateIpConfiguration(
      {
        ipAddress: String(payload.ipAddress ?? ''),
        subnetMask: String(payload.subnetMask ?? ''),
        defaultGateway: String(payload.defaultGateway ?? ''),
        dnsServer: String(payload.dnsServer ?? ''),
      },
      {
        targetNetwork: '192.168.10.64/26',
        expectedGateway: '192.168.10.65',
        expectedDns: '192.168.10.10',
      }
    );
    isSuccess = res.isValid;
    scorePercent = res.scorePercent;
    errorsDetected = res.errors;
    feedback = res.feedback;
  } else if (simulationType === 'cli') {
    const executed = ((payload.commandsExecuted ?? []) as string[]).map((c) => c.toLowerCase());
    const rootCause = String(payload.rootCause ?? '');
    const ranIpCheck = executed.some((c) => c.startsWith('ipconfig') || c.startsWith('ifconfig') || c.startsWith('ip addr'));
    const ranPing = executed.some((c) => c.startsWith('ping'));
    const ranDnsCheck = executed.some((c) => c.startsWith('nslookup'));

    if (!ranIpCheck) errorsDetected.push('Belum memeriksa konfigurasi IP client (ipconfig/ifconfig).');
    if (!ranPing) errorsDetected.push('Belum menguji konektivitas ICMP (ping).');
    if (!ranDnsCheck) errorsDetected.push('Belum memeriksa resolusi DNS (nslookup).');
    if (rootCause !== 'dns_service_down') {
      errorsDetected.push('Diagnosis akar gangguan belum tepat (periksa hasil ping IP vs nslookup).');
    }

    const checks = 4 - errorsDetected.length;
    scorePercent = Math.round((checks / 4) * 100);
    isSuccess = errorsDetected.length === 0;
    feedback = isSuccess
      ? 'Investigasi CLI tepat! Anda membuktikan koneksi IP lancar dan DNS 10.20.1.53 mengalami kegagalan.'
      : 'Gunakan urutan diagnostik ipconfig -> ping -> nslookup lalu pilih akar masalah yang sesuai bukti.';
  } else if (simulationType === 'topology') {
    const nodes = (payload.nodes ?? []) as TopologyNode[];
    const links = (payload.links ?? []) as TopologyLink[];
    const res = validateTopologyGraph(nodes, links, {
      requireServer: true,
      requireIsp: false,
      requireTrunk: true,
    });
    isSuccess = res.isValid;
    scorePercent = res.scorePercent;
    errorsDetected = res.errors;
    feedback = isSuccess
      ? 'Topologi NOC valid! Jalur PC -> Switch (Trunk 802.1Q) -> Router -> Server aktif.'
      : 'Topologi belum memenuhi standar NOC antar-VLAN.';
  } else if (simulationType === 'troubleshooting') {
    const fixedTelnet = Boolean(payload.disableTelnet);
    const enabledSsh = Boolean(payload.enableSsh);
    const blockedAttacker = Boolean(payload.blockAttackerIp);
    const ruleOrderValid = Boolean(payload.denyBeforeAllow);

    if (!fixedTelnet) errorsDetected.push('Port Telnet (23) masih terbuka tanpa enkripsi.');
    if (!enabledSsh) errorsDetected.push('SSH (port 22) untuk manajemen aman belum diaktifkan.');
    if (!blockedAttacker) errorsDetected.push('IP penyerang belum diblokir pada ACL.');
    if (!ruleOrderValid) errorsDetected.push('Urutan aturan ACL salah: DENY spesifik harus sebelum ALLOW umum.');

    scorePercent = Math.round(((4 - errorsDetected.length) / 4) * 100);
    isSuccess = errorsDetected.length === 0;
    feedback = isSuccess
      ? 'Audit Firewall & Hardening Kota Digital berhasil! Infrastruktur aman.'
      : 'Masih terdapat celah keamanan pada aturan firewall.';
  }

  const dbResult = mutateLocalDb((db) => {
    const mission = db.missions.find((m) => m.id === missionId) ?? db.missions[0];
    const membership = db.classMembers.find((m) => m.studentId === user.id);
    const priorSimCount = db.simulationAttempts.filter(
      (s) => s.studentId === user.id && s.missionId === mission.id
    ).length;

    db.simulationAttempts.push({
      id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId: user.id,
      classId: membership?.classId ?? null,
      missionId: mission.id,
      competencyId: mission.competencyId,
      simulationType,
      submittedPayload: payload,
      isSuccess,
      scorePercent,
      timeSpentSec,
      attemptNumber: priorSimCount + 1,
      difficulty: mission.difficulty,
      errorsDetected,
      createdAt: new Date().toISOString(),
    });

    db.learningHistory.push({
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId: user.id,
      missionId: mission.id,
      competencyId: mission.competencyId,
      eventType: isSuccess ? 'mission_complete' : 'simulation_run',
      scoreDelta: scorePercent,
      summary: `${simulationType}: ${isSuccess ? 'Berhasil' : 'Perlu perbaikan'} (${scorePercent}%).`,
      recordedAt: new Date().toISOString(),
    });

    let xpAwarded = 0;
    let coinsAwarded = 0;
    let unlockedAreas: string[] = [];
    let newAchievements: { code: string; title: string; xpBonus: number; coinsBonus: number }[] = [];
    let newLevel = 1;

    let progress = db.playerProgress.find((p) => p.studentId === user.id);
    if (!progress && user.role === 'siswa') {
      progress = {
        studentId: user.id,
        xp: 0,
        coins: 0,
        level: 1,
        streakDays: 1,
        lastActiveDate: new Date().toISOString().slice(0, 10),
        currentArea: 'networking-village',
        posX: 280,
        posY: 260,
        unlockedAreas: ['networking-village', 'computer-laboratory'],
        completedMissions: [],
        dailyMissionCompleted: false,
        weeklyChallengeProgress: 0,
        updatedAt: new Date().toISOString(),
      };
      db.playerProgress.push(progress);
    }

    if (progress) {
      if (isSuccess) {
        const firstCompletion = !progress.completedMissions.includes(mission.id);
        if (firstCompletion) {
          progress.completedMissions.push(mission.id);
          xpAwarded += mission.xpReward;
          coinsAwarded += mission.coinReward;
        } else {
          xpAwarded += 25;
          coinsAwarded += 10;
        }
        progress.dailyMissionCompleted = true;
        progress.weeklyChallengeProgress = Math.min(5, progress.weeklyChallengeProgress + 1);
        progress.unlockedAreas = computeUnlockedAreas(progress.completedMissions);
      } else {
        xpAwarded += 10; // effort XP
      }

      progress.xp += xpAwarded;
      progress.coins += coinsAwarded;
      progress.level = calculateLevelFromXp(progress.xp);
      progress.updatedAt = new Date().toISOString();

      const alreadyCodes = db.unlockedAchievements
        .filter((u) => u.studentId === user.id)
        .map((u) => u.code);

      const earned = evaluateNewAchievements(progress, db.achievements, alreadyCodes, {
        simType: simulationType,
        scorePercent,
      });

      for (const ach of earned) {
        db.unlockedAchievements.push({
          studentId: user.id,
          code: ach.code,
          unlockedAt: new Date().toISOString(),
        });
        progress.xp += ach.xpBonus;
        progress.coins += ach.coinsBonus;
        progress.level = calculateLevelFromXp(progress.xp);
        xpAwarded += ach.xpBonus;
        coinsAwarded += ach.coinsBonus;
        newAchievements.push({
          code: ach.code,
          title: ach.title,
          xpBonus: ach.xpBonus,
          coinsBonus: ach.coinsBonus,
        });
      }

      unlockedAreas = progress.unlockedAreas;
      newLevel = progress.level;
    }

    return {
      isSuccess,
      scorePercent,
      errorsDetected,
      feedback,
      reward: {
        xpAwarded,
        coinsAwarded,
        newLevel,
        unlockedAreas,
        newAchievements,
      },
    };
  });

  return NextResponse.json(dbResult);
}
