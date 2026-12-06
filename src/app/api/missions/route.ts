import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { readLocalDb } from '@/lib/db/localStore';
import type { PublicAssessmentQuestion } from '@/types';

export async function GET() {
  const user = await getCurrentUser();
  const db = readLocalDb();

  const progress = user
    ? db.playerProgress.find((p) => p.studentId === user.id)
    : null;

  // Strip `isCorrect` & `explanation` before sending questions to browser!
  const publicQuestions: PublicAssessmentQuestion[] = db.questions.map((q) => ({
    id: q.id,
    missionId: q.missionId,
    competencyId: q.competencyId,
    indicatorCode: q.indicatorCode,
    questionText: q.questionText,
    difficulty: q.difficulty,
    points: q.points,
    options: q.options.map((o) => ({
      id: o.id,
      optionKey: o.optionKey,
      optionText: o.optionText,
    })),
  }));

  return NextResponse.json({
    competencies: db.competencies,
    materials: db.materials,
    missions: db.missions.filter((m) => m.isActive),
    questions: publicQuestions,
    unlockedAreas: progress?.unlockedAreas ?? ['networking-village', 'computer-laboratory'],
    completedMissions: progress?.completedMissions ?? [],
  });
}
