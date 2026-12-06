import { describe, expect, it } from 'vitest';
import { createInitialSeedState } from '@/lib/seed/seedData';
import {
  classifyMasteryStatus,
  computeClassPerformance,
  computeStudentCompetencyScores,
  generateIntelligentRecommendations,
} from '@/lib/analytics/competencyEngine';

describe('Intelligent Learning Analytics & Recommendation Engine', () => {
  it('does not assign mastery status from a single question (min evidence = 3)', () => {
    expect(classifyMasteryStatus(100, 1)).toBe('Belum Cukup Bukti');
    expect(classifyMasteryStatus(100, 2)).toBe('Belum Cukup Bukti');
    expect(classifyMasteryStatus(92, 3)).toBe('Sangat Menguasai');
    expect(classifyMasteryStatus(82, 3)).toBe('Menguasai');
    expect(classifyMasteryStatus(68, 3)).toBe('Berkembang');
    expect(classifyMasteryStatus(45, 3)).toBe('Perlu Bimbingan');
  });

  it('computes Raka competency scores and generates Subnetting recommendation with evidence', () => {
    const seed = createInitialSeedState();
    const rakaId = '20000000-0000-0000-0000-000000000003';
    const scores = computeStudentCompetencyScores(
      rakaId,
      seed.competencies,
      seed.studentAnswers,
      seed.simulationAttempts
    );

    const devicesScore = scores.find((s) => s.competencyCode === 'COMP_DEVICES');
    const subnetScore = scores.find((s) => s.competencyCode === 'COMP_SUBNETTING');

    expect(devicesScore?.evidenceCount).toBeGreaterThanOrEqual(3);
    expect(devicesScore?.status).toBe('Sangat Menguasai');
    expect(subnetScore?.status).toBe('Perlu Bimbingan');

    const recs = generateIntelligentRecommendations(
      rakaId,
      scores,
      seed.missions,
      seed.studentAnswers,
      seed.simulationAttempts
    );
    const subnetRec = recs.find((r) => r.competencyId === subnetScore?.competencyId);
    expect(subnetRec).toBeDefined();
    expect(subnetRec?.recommendedTopics).toContain('Subnet Mask');
    expect(subnetRec?.evidenceReason.length).toBeGreaterThan(20);
  });

  it('computes class performance heatmap summary and prioritizes weak topics', () => {
    const seed = createInitialSeedState();
    const studentIds = seed.classMembers.map((m) => m.studentId);
    const { summaries, classRecommendation } = computeClassPerformance(
      studentIds,
      seed.competencies,
      seed.studentAnswers,
      seed.simulationAttempts
    );

    const subnetSummary = summaries.find((s) => s.competencyCode === 'COMP_SUBNETTING');
    expect(subnetSummary?.assessedStudents).toBeGreaterThan(0);
    expect(classRecommendation.toLowerCase()).toContain('subnetting');
  });
});
