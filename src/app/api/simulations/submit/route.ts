import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth/session';
import { mutateLocalDb } from '@/lib/db/localStore';
import { validateIpConfiguration } from '@/lib/network/ipv4';
import { validateTopologyGraph, type TopologyLink, type TopologyNode } from '@/lib/network/topologyValidator';
import { evaluateFirewallAcl, type FirewallRule } from '@/lib/network/firewallValidator';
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
      modem: 'wan-modulation',
      server: 'service-provider',
      nic: 'host-interface',
      fiber: 'long-distance-light',
    };
    let correct = 0;
    const total = Object.keys(expected).length;
    for (const [device, role] of Object.entries(expected)) {
      if (answers[device] === role) correct += 1;
      else errorsDetected.push(`Fungsi ${device.toUpperCase()} belum tepat.`);
    }
    scorePercent = Math.round((correct / total) * 100);
    isSuccess = scorePercent >= 85;
    feedback = isSuccess
      ? `Identifikasi perangkat tepat (${correct}/${total}). Anda siap merakit infrastruktur Lab TJKT.`
      : `Baru ${correct}/${total} perangkat tepat. Pelajari kembali peran Layer 1/2/3, Modem, NIC, dan Fiber Optic.`;
  } else if (simulationType === 'assembly') {
    const steps = (payload.connections ?? []) as string[];
    const required = [
      'pc-to-switch-utp',
      'switch-to-router-uplink',
      'building-fiber-sm',
      'router-to-modem-wan',
      'switch-to-ap-poe',
    ];
    const forbidden = ['pc-direct-isp', 'utp-250m-backbone', 'hub-replace-switch'];

    const missing = required.filter((r) => !steps.includes(r));
    const badSelected = forbidden.filter((f) => steps.includes(f));

    errorsDetected = [
      ...missing.map((m) => `Tautan wajib belum dipasang: ${m}`),
      ...badSelected.map((b) => `Konfigurasi fisik keliru dipilih: ${b}`),
    ];

    const totalPoints = required.length;
    const rawScore = Math.max(0, totalPoints - missing.length - badSelected.length);
    scorePercent = Math.round((rawScore / totalPoints) * 100);
    isSuccess = missing.length === 0 && badSelected.length === 0;
    feedback = isSuccess
      ? 'Perakitan fisik jaringan lengkap: UTP Straight LAN, PoE Access Point, Backbone Fiber 250m, dan WAN Router-Modem!'
      : 'Rangkaian kabel masih memiliki komponen hilang atau pemilihan media yang salah.';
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

    const vlsm = (payload.vlsm ?? {}) as Record<string, string>;
    const vlsmErrors: string[] = [];
    if (vlsm.labA !== '/26') vlsmErrors.push('VLSM Lab A (butuh 50 host) seharusnya menggunakan prefix /26 (62 host).');
    if (vlsm.guru !== '/27') vlsmErrors.push('VLSM Ruang Guru (butuh 25 host) seharusnya menggunakan prefix /27 (30 host).');
    if (vlsm.server !== '/28') vlsmErrors.push('VLSM Ruang Server (butuh 10 host) seharusnya menggunakan prefix /28 (14 host).');

    errorsDetected = [...res.errors, ...vlsmErrors];
    const vlsmScore = Math.round(((3 - vlsmErrors.length) / 3) * 100);
    scorePercent = Math.round(res.scorePercent * 0.6 + vlsmScore * 0.4);
    isSuccess = res.isValid && vlsmErrors.length === 0;
    feedback = isSuccess
      ? 'Konfigurasi IPv4 host /26 dan pembagian VLSM 3 ruangan seluruhnya akurat!'
      : 'Periksa kembali perhitungan host IPv4 /26 dan efisiensi prefix VLSM tiap ruangan.';
  } else if (simulationType === 'cli') {
    const executed = ((payload.commandsExecuted ?? []) as string[]).map((c) => c.toLowerCase());
    const dnsFinding = String(payload.dnsFinding ?? '');
    const dhcpFinding = String(payload.dhcpFinding ?? '');
    const routeFinding = String(payload.routeFinding ?? '');

    const ranIpCheck = executed.some((c) => c.includes('ipconfig') || c.includes('ifconfig') || c.includes('ip addr'));
    const ranPc2Check = executed.some((c) => c.includes('--pc2'));
    const ranPing = executed.some((c) => c.startsWith('ping'));
    const ranTrace = executed.some((c) => c.startsWith('traceroute') || c.startsWith('tracert'));
    const ranNslookup = executed.some((c) => c.startsWith('nslookup'));
    const ranNetstat = executed.some((c) => c.startsWith('netstat'));

    if (!ranIpCheck || !ranPc2Check) errorsDetected.push('Periksa konfigurasi IP PC-01 dan PC-02 (`ipconfig --pc2`).');
    if (!ranPing) errorsDetected.push('Belum menguji konektivitas ICMP (`ping`).');
    if (!ranTrace) errorsDetected.push('Belum melacak jalur hop ke subnet 10.20.2.20 (`traceroute`).');
    if (!ranNslookup) errorsDetected.push('Belum menguji resolusi domain (`nslookup`).');
    if (!ranNetstat) errorsDetected.push('Belum memeriksa status port layanan (`netstat`).');

    if (dnsFinding !== 'dns_port53_stopped') {
      errorsDetected.push('Diagnosis kasus Portal (1): belum tepat — periksa status port 53 di netstat & nslookup.');
    }
    if (dhcpFinding !== 'dhcp_apipa_exhausted') {
      errorsDetected.push('Diagnosis kasus PC-02 (2): belum tepat — periksa IP 169.254.x.x & port 67 di netstat.');
    }
    if (routeFinding !== 'routing_loop_ttl') {
      errorsDetected.push('Diagnosis kasus Subnet 10.20.2.20 (3): belum tepat — jalankan traceroute 10.20.2.20.');
    }

    const totalChecks = 8;
    scorePercent = Math.round(((totalChecks - errorsDetected.length) / totalChecks) * 100);
    isSuccess = errorsDetected.length === 0;
    feedback = isSuccess
      ? 'Investigasi forensik CLI tuntas! Anda menemukan kegagalan DNS (port 53), kehabisan pool DHCP (APIPA), dan routing loop ke 10.20.2.20.'
      : 'Lengkapi seluruh perintah diagnostik (termasuk --pc2, traceroute, netstat) dan pastikan ke-3 akar gangguan tepat.';
  } else if (simulationType === 'topology') {
    const nodes = (payload.nodes ?? []) as TopologyNode[];
    const links = (payload.links ?? []) as TopologyLink[];
    const staticRouteNextHop = String(payload.staticRouteNextHop ?? '');
    const res = validateTopologyGraph(nodes, links, {
      requireServer: true,
      requireIsp: true,
      requireTrunk: true,
      requireDualVlan: true,
      staticRouteNextHop,
    });
    isSuccess = res.isValid;
    scorePercent = res.scorePercent;
    errorsDetected = res.errors;
    feedback = isSuccess
      ? 'Arsitektur NOC Valid! Dual-VLAN (10 & 20) tersegmen rapi melalui Trunk 802.1Q, Router, Static Route, Server & ISP.'
      : 'Topologi NOC belum memenuhi standar segmentasi VLAN, Trunk 802.1Q, Static Route, dan konektivitas ISP.';
  } else if (simulationType === 'troubleshooting') {
    const rules = (payload.rules ?? []) as FirewallRule[];
    const evalRes = evaluateFirewallAcl(rules);
    isSuccess = evalRes.isValid;
    scorePercent = evalRes.scorePercent;
    errorsDetected = evalRes.errors;
    feedback = isSuccess
      ? 'Audit Firewall ACL Sempurna! Semua 5 skenario paket serangan & trafik sah ditangani sesuai urutan First-Match.'
      : 'Kebijakan Firewall masih gagal menyaring paket uji. Perhatikan urutan aturan (DENY spesifik di atas ALLOW) dan port berbahaya.';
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
    const newAchievements: { code: string; title: string; xpBonus: number; coinsBonus: number }[] = [];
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
          if (priorSimCount === 0 && scorePercent === 100) {
            xpAwarded += 50; // First-try perfection bonus!
          }
        } else {
          xpAwarded += 25;
          coinsAwarded += 10;
        }
        progress.dailyMissionCompleted = true;
        progress.weeklyChallengeProgress = Math.min(5, progress.weeklyChallengeProgress + 1);
        progress.unlockedAreas = computeUnlockedAreas(progress.completedMissions);
      } else {
        xpAwarded += 10;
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
