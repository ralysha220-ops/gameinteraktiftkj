import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { readLocalDb } from '@/lib/db/localStore';
import {
  computeStudentCompetencyScores,
  DEFAULT_THRESHOLDS,
  generateIntelligentRecommendations,
} from '@/lib/analytics/competencyEngine';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const requestedStudentId = searchParams.get('studentId');

  const db = readLocalDb();

  let targetStudentId = user.id;
  if (requestedStudentId && (user.role === 'guru' || user.role === 'super_admin')) {
    targetStudentId = requestedStudentId;
  }

  const membership = db.classMembers.find((m) => m.studentId === targetStudentId);
  const classroom = membership ? db.classes.find((c) => c.id === membership.classId) : null;
  const thresholds = classroom?.competencyThresholds ?? DEFAULT_THRESHOLDS;

  const scores = computeStudentCompetencyScores(
    targetStudentId,
    db.competencies,
    db.studentAnswers,
    db.simulationAttempts,
    thresholds
  );

  const assessed = scores.filter((s) => s.evidenceCount > 0);
  const overallMastery =
    assessed.length > 0
      ? Math.round(assessed.reduce((acc, s) => acc + s.score, 0) / assessed.length)
      : 0;

  const mastered = scores.filter(
    (s) => s.status === 'Sangat Menguasai' || s.status === 'Menguasai'
  );
  const needsImprovement = scores.filter(
    (s) => s.status === 'Perlu Bimbingan' || s.status === 'Berkembang'
  );

  const recommendations = generateIntelligentRecommendations(
    targetStudentId,
    scores,
    db.missions,
    db.studentAnswers,
    db.simulationAttempts
  );

  const progress = db.playerProgress.find((p) => p.studentId === targetStudentId);
  const history = db.learningHistory
    .filter((h) => h.studentId === targetStudentId)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))
    .slice(0, 25);

  return NextResponse.json({
    studentId: targetStudentId,
    thresholds,
    overallMastery,
    totalEvidence: assessed.reduce((acc, s) => acc + s.evidenceCount, 0),
    scores,
    mastered,
    needsImprovement,
    recommendations,
    completedMissions: progress?.completedMissions ?? [],
    history,
  });
}
