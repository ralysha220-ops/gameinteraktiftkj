import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth/session';
import { mutateLocalDb, readLocalDb } from '@/lib/db/localStore';
import {
  computeClassPerformance,
  computeStudentCompetencyScores,
  generateIntelligentRecommendations,
} from '@/lib/analytics/competencyEngine';

export async function GET() {
  const teacher = await requireRole(['guru', 'super_admin']);
  if (!teacher) {
    return NextResponse.json({ error: 'Akses khusus Guru / Super Admin' }, { status: 403 });
  }

  const db = readLocalDb();
  const managedClasses =
    teacher.role === 'super_admin'
      ? db.classes
      : db.classes.filter((c) => c.teacherId === teacher.id);

  const activeClass = managedClasses[0] ?? db.classes[0];
  if (!activeClass) {
    return NextResponse.json({ classes: [], students: [], heatmap: [], performance: null });
  }

  const memberIds = db.classMembers
    .filter((m) => m.classId === activeClass.id)
    .map((m) => m.studentId);

  const students = db.profiles.filter((p) => memberIds.includes(p.id) && p.role === 'siswa');

  const { summaries, classRecommendation } = computeClassPerformance(
    memberIds,
    db.competencies,
    db.studentAnswers,
    db.simulationAttempts,
    activeClass.competencyThresholds
  );

  const studentDetails = students.map((st) => {
    const scores = computeStudentCompetencyScores(
      st.id,
      db.competencies,
      db.studentAnswers,
      db.simulationAttempts,
      activeClass.competencyThresholds
    );
    const assessed = scores.filter((s) => s.evidenceCount > 0);
    const avgScore =
      assessed.length > 0
        ? Math.round(assessed.reduce((a, s) => a + s.score, 0) / assessed.length)
        : 0;
    const progress = db.playerProgress.find((p) => p.studentId === st.id);
    const recommendations = generateIntelligentRecommendations(
      st.id,
      scores,
      db.missions,
      db.studentAnswers,
      db.simulationAttempts
    );

    const recentAnswers = db.studentAnswers
      .filter((a) => a.studentId === st.id)
      .slice(-10)
      .reverse();
    const recentSims = db.simulationAttempts
      .filter((s) => s.studentId === st.id)
      .slice(-10)
      .reverse();

    return {
      studentId: st.id,
      fullName: st.fullName,
      email: st.email,
      avatarId: st.avatarId,
      xp: progress?.xp ?? 0,
      level: progress?.level ?? 1,
      completedMissions: progress?.completedMissions.length ?? 0,
      avgScore,
      needsRemedial: scores.some((s) => s.status === 'Perlu Bimbingan'),
      readyEnrichment: avgScore >= activeClass.competencyThresholds.veryHigh,
      scores,
      recommendations,
      recentAnswers,
      recentSims,
    };
  });

  const activeComps = summaries.filter((s) => s.assessedStudents > 0);
  const highestComp = [...activeComps].sort((a, b) => b.avgScore - a.avgScore)[0] ?? null;
  const lowestComp = [...activeComps].sort((a, b) => a.avgScore - b.avgScore)[0] ?? null;
  const avgClassMastery =
    activeComps.length > 0
      ? Math.round(activeComps.reduce((a, s) => a + s.avgScore, 0) / activeComps.length)
      : 0;

  return NextResponse.json({
    activeClass,
    classes: managedClasses,
    kpis: {
      totalStudents: students.length,
      activeStudents: students.filter((s) => s.isActive).length,
      totalMissions: db.missions.length,
      avgClassMastery,
      highestCompetency: highestComp,
      lowestCompetency: lowestComp,
      remedialStudents: studentDetails.filter((s) => s.needsRemedial).length,
      enrichmentStudents: studentDetails.filter((s) => s.readyEnrichment).length,
    },
    competencies: db.competencies,
    performanceSummaries: summaries,
    classRecommendation,
    students: studentDetails,
    missions: db.missions,
  });
}

const TeacherPatchSchema = z.object({
  action: z.enum(['toggle_leaderboard', 'update_thresholds', 'update_mission_difficulty', 'create_question']),
  classId: z.string().optional(),
  leaderboardVisible: z.boolean().optional(),
  thresholds: z
    .object({
      veryHigh: z.number().min(75).max(99),
      high: z.number().min(60).max(90),
      developing: z.number().min(40).max(79),
    })
    .optional(),
  missionId: z.string().optional(),
  difficulty: z.enum(['easy', 'normal', 'hard']).optional(),
  question: z
    .object({
      missionId: z.string(),
      competencyId: z.string(),
      questionText: z.string().min(10),
      explanation: z.string().min(5),
      options: z.array(z.string().min(1)).length(4),
      correctIndex: z.number().int().min(0).max(3),
    })
    .optional(),
});

export async function PATCH(req: Request) {
  const teacher = await requireRole(['guru', 'super_admin']);
  if (!teacher) {
    return NextResponse.json({ error: 'Akses khusus Guru / Super Admin' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = TeacherPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Input guru tidak valid' }, { status: 400 });
  }

  const updated = mutateLocalDb((db) => {
    const cls = db.classes.find((c) => c.id === parsed.data.classId) ?? db.classes[0];
    if (parsed.data.action === 'toggle_leaderboard' && cls && typeof parsed.data.leaderboardVisible === 'boolean') {
      cls.leaderboardVisible = parsed.data.leaderboardVisible;
    }
    if (parsed.data.action === 'update_thresholds' && cls && parsed.data.thresholds) {
      cls.competencyThresholds = parsed.data.thresholds;
    }
    if (parsed.data.action === 'update_mission_difficulty' && parsed.data.missionId && parsed.data.difficulty) {
      const m = db.missions.find((item) => item.id === parsed.data.missionId);
      if (m) m.difficulty = parsed.data.difficulty;
    }
    if (parsed.data.action === 'create_question' && parsed.data.question) {
      const qid = `q-custom-${Date.now()}`;
      const keys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
      db.questions.push({
        id: qid,
        missionId: parsed.data.question.missionId,
        competencyId: parsed.data.question.competencyId,
        indicatorCode: 'IND-CUSTOM',
        questionText: parsed.data.question.questionText,
        explanation: parsed.data.question.explanation,
        difficulty: 'normal',
        points: 25,
        options: parsed.data.question.options.map((text, idx) => ({
          id: `${qid}-${keys[idx].toLowerCase()}`,
          optionKey: keys[idx],
          optionText: text,
          isCorrect: idx === parsed.data.question!.correctIndex,
        })),
      });
    }
    return cls;
  });

  return NextResponse.json({ ok: true, activeClass: updated });
}
