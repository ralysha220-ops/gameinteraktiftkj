import type {
  Competency,
  CompetencyScore,
  CompetencyThresholds,
  LearningRecommendation,
  MasteryStatus,
  Mission,
  SimulationAttemptRecord,
  StudentAnswerRecord,
} from '@/types';

export const MIN_EVIDENCE_THRESHOLD = 3;

export const DEFAULT_THRESHOLDS: CompetencyThresholds = {
  veryHigh: 90,
  high: 80,
  developing: 60,
};

export function classifyMasteryStatus(
  score: number,
  evidenceCount: number,
  thresholds: CompetencyThresholds = DEFAULT_THRESHOLDS
): MasteryStatus {
  if (evidenceCount < MIN_EVIDENCE_THRESHOLD) {
    return 'Belum Cukup Bukti';
  }
  if (score >= thresholds.veryHigh) return 'Sangat Menguasai';
  if (score >= thresholds.high) return 'Menguasai';
  if (score >= thresholds.developing) return 'Berkembang';
  return 'Perlu Bimbingan';
}

export function computeStudentCompetencyScores(
  studentId: string,
  competencies: Competency[],
  answers: StudentAnswerRecord[],
  simulations: SimulationAttemptRecord[],
  thresholds: CompetencyThresholds = DEFAULT_THRESHOLDS
): CompetencyScore[] {
  const now = new Date().toISOString();

  return competencies.map((comp) => {
    const compAnswers = answers.filter(
      (a) => a.studentId === studentId && a.competencyId === comp.id
    );
    const compSims = simulations.filter(
      (s) => s.studentId === studentId && s.competencyId === comp.id
    );

    const evidenceCount = compAnswers.length + compSims.length;

    if (evidenceCount === 0) {
      return {
        studentId,
        competencyId: comp.id,
        competencyCode: comp.code,
        competencyName: comp.name,
        score: 0,
        evidenceCount: 0,
        status: 'Belum Cukup Bukti',
        weakIndicators: [],
        updatedAt: now,
      };
    }

    // Weight simulation attempts higher (1.5x) than individual quiz answers (1.0x)
    let weightedSum = 0;
    let totalWeight = 0;
    const errorCounts = new Map<string, number>();

    for (const ans of compAnswers) {
      const attemptPenalty = Math.max(0.6, 1 - (ans.attemptNumber - 1) * 0.15);
      const itemScore = ans.isCorrect ? 100 * attemptPenalty : 0;
      weightedSum += itemScore * 1.0;
      totalWeight += 1.0;
      if (!ans.isCorrect && ans.errorTag) {
        errorCounts.set(ans.errorTag, (errorCounts.get(ans.errorTag) ?? 0) + 1);
      }
    }

    for (const sim of compSims) {
      weightedSum += sim.scorePercent * 1.5;
      totalWeight += 1.5;
      for (const err of sim.errorsDetected) {
        errorCounts.set(err, (errorCounts.get(err) ?? 0) + 1);
      }
    }

    const score = Math.round(weightedSum / totalWeight);
    const weakIndicators = Array.from(errorCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([tag]) => tag);

    return {
      studentId,
      competencyId: comp.id,
      competencyCode: comp.code,
      competencyName: comp.name,
      score,
      evidenceCount,
      status: classifyMasteryStatus(score, evidenceCount, thresholds),
      weakIndicators,
      updatedAt: now,
    };
  });
}

export function generateIntelligentRecommendations(
  studentId: string,
  scores: CompetencyScore[],
  missions: Mission[],
  answers: StudentAnswerRecord[],
  simulations: SimulationAttemptRecord[]
): LearningRecommendation[] {
  const now = new Date().toISOString();
  const recommendations: LearningRecommendation[] = [];

  const scoreByCode = new Map(scores.map((s) => [s.competencyCode, s]));
  const ipScore = scoreByCode.get('COMP_IP_ADDR');
  const subnetScore = scoreByCode.get('COMP_SUBNETTING');

  for (const s of scores) {
    if (s.evidenceCount === 0) continue;

    const needsSupport =
      s.status === 'Perlu Bimbingan' ||
      s.status === 'Berkembang' ||
      (s.evidenceCount < MIN_EVIDENCE_THRESHOLD && s.score < 70);

    if (!needsSupport) continue;

    const missionForComp = missions.find((m) => m.competencyId === s.competencyId) ?? null;
    const failedCount =
      answers.filter((a) => a.studentId === studentId && a.competencyId === s.competencyId && !a.isCorrect).length +
      simulations.filter((sim) => sim.studentId === studentId && sim.competencyId === s.competencyId && !sim.isSuccess).length;

    let topics: string[] = [s.competencyName, 'Latihan Soal Terstruktur'];
    let evidenceReason = `Skor ${s.competencyName} saat ini ${s.score}% dari ${s.evidenceCount} bukti (${failedCount} percobaan perlu perbaikan).`;

    if (s.competencyCode === 'COMP_SUBNETTING') {
      topics = [
        'Network ID dan Host ID',
        'Subnet Mask',
        'Notasi CIDR',
        'Perhitungan Jumlah Host (2^h - 2)',
        'Simulasi Subnetting IP Configuration',
        'Misi Remedial: Kekacauan Subnet Balai Kota',
      ];
      if (ipScore && ipScore.score >= 75 && subnetScore) {
        evidenceReason = `Anda menguasai dasar IP Addressing (${ipScore.score}%), tetapi skor Subnetting masih ${subnetScore.score}% dengan kendala: ${s.weakIndicators.join(', ') || 'penentuan host & mask'}.`;
      }
    } else if (s.competencyCode === 'COMP_ROUTING' || s.competencyCode === 'COMP_VLAN') {
      topics = [
        'Default Gateway',
        'Routing Table & Next-Hop',
        'Static Routing',
        'VLAN Trunk 802.1Q & Simulasi Komunikasi Antar-Jaringan',
      ];
    } else if (
      s.competencyCode === 'COMP_TROUBLESHOOT' ||
      s.competencyCode === 'COMP_DNS' ||
      s.competencyCode === 'COMP_DHCP'
    ) {
      topics = [
        'Analisis IP & APIPA',
        'Perintah Ping & Traceroute',
        'Diagnostik DNS (nslookup)',
        'Identifikasi Gangguan Jaringan Bertahap',
      ];
    } else if (s.competencyCode === 'COMP_SECURITY') {
      topics = [
        'Audit Aturan Firewall (ACL)',
        'Hardening Port (SSH vs Telnet)',
        'Analisis Koneksi Netstat',
      ];
    }

    recommendations.push({
      id: `rec-${studentId}-${s.competencyId}`,
      studentId,
      competencyId: s.competencyId,
      competencyName: s.competencyName,
      priority: s.score < 60 ? 'high' : 'medium',
      recommendedTopics: topics,
      recommendedMissionId: missionForComp?.id ?? null,
      recommendedMissionTitle: missionForComp?.title ?? null,
      evidenceReason,
      isCompleted: false,
      createdAt: now,
    });
  }

  return recommendations.sort((a, b) => (a.priority === 'high' ? -1 : 1) - (b.priority === 'high' ? -1 : 1));
}

export interface ClassCompetencySummary {
  competencyId: string;
  competencyCode: string;
  competencyName: string;
  masteryRate: number;
  avgScore: number;
  assessedStudents: number;
  remedialCount: number;
  enrichmentCount: number;
}

export function computeClassPerformance(
  studentIds: string[],
  competencies: Competency[],
  answers: StudentAnswerRecord[],
  simulations: SimulationAttemptRecord[],
  thresholds: CompetencyThresholds = DEFAULT_THRESHOLDS
): {
  summaries: ClassCompetencySummary[];
  classRecommendation: string;
} {
  const perStudentScores = studentIds.map((sid) =>
    computeStudentCompetencyScores(sid, competencies, answers, simulations, thresholds)
  );

  const summaries: ClassCompetencySummary[] = competencies.map((comp) => {
    const scoresForComp = perStudentScores
      .map((list) => list.find((item) => item.competencyId === comp.id)!)
      .filter((item) => item.evidenceCount > 0);

    if (scoresForComp.length === 0) {
      return {
        competencyId: comp.id,
        competencyCode: comp.code,
        competencyName: comp.name,
        masteryRate: 0,
        avgScore: 0,
        assessedStudents: 0,
        remedialCount: 0,
        enrichmentCount: 0,
      };
    }

    const mastered = scoresForComp.filter((s) => s.score >= thresholds.high).length;
    const remedial = scoresForComp.filter((s) => s.score < thresholds.developing).length;
    const enrichment = scoresForComp.filter((s) => s.score >= thresholds.veryHigh).length;
    const avgScore = Math.round(
      scoresForComp.reduce((acc, s) => acc + s.score, 0) / scoresForComp.length
    );

    return {
      competencyId: comp.id,
      competencyCode: comp.code,
      competencyName: comp.name,
      masteryRate: Math.round((mastered / scoresForComp.length) * 100),
      avgScore,
      assessedStudents: scoresForComp.length,
      remedialCount: remedial,
      enrichmentCount: enrichment,
    };
  });

  const activeSummaries = summaries
    .filter((s) => s.assessedStudents > 0)
    .sort((a, b) => a.masteryRate - b.masteryRate);

  const weakTopics = activeSummaries.filter((s) => s.masteryRate < 65).slice(0, 2);
  const classRecommendation =
    weakTopics.length > 0
      ? `Prioritaskan pembelajaran ${weakTopics.map((t) => t.competencyName).join(' dan ')} karena tingkat penguasaan kelas baru mencapai ${weakTopics.map((t) => `${t.masteryRate}%`).join(' dan ')}.`
      : 'Penguasaan kelas pada kompetensi yang telah diuji sudah baik. Lanjutkan ke misi lanjutan NOC dan Cyber Security.';

  return { summaries, classRecommendation };
}
