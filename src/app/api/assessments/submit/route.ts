import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth/session';
import { mutateLocalDb } from '@/lib/db/localStore';
import { checkRateLimit } from '@/lib/validation/rateLimit';

const SubmitAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().min(1),
  timeSpentSec: z.number().int().min(1).max(3600),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }

  const rl = checkRateLimit(`answer:${user.id}`, 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Terlalu cepat mengirim jawaban.' }, { status: 429 });
  }

  const body = await req.json();
  const parsed = SubmitAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Payload jawaban tidak valid.' }, { status: 400 });
  }

  const result = mutateLocalDb((db) => {
    const question = db.questions.find((q) => q.id === parsed.data.questionId);
    if (!question) return { error: 'Soal tidak ditemukan', status: 404 as const };

    const chosenOption = question.options.find((o) => o.id === parsed.data.selectedOptionId);
    if (!chosenOption) return { error: 'Pilihan jawaban tidak valid', status: 400 as const };

    const priorAttempts = db.studentAnswers.filter(
      (a) => a.studentId === user.id && a.questionId === question.id
    ).length;

    const membership = db.classMembers.find((m) => m.studentId === user.id);
    const isCorrect = chosenOption.isCorrect;

    db.studentAnswers.push({
      id: `ans-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentId: user.id,
      classId: membership?.classId ?? null,
      missionId: question.missionId,
      competencyId: question.competencyId,
      questionId: question.id,
      selectedOptionId: chosenOption.id,
      isCorrect,
      timeSpentSec: parsed.data.timeSpentSec,
      attemptNumber: priorAttempts + 1,
      difficulty: question.difficulty,
      errorTag: isCorrect ? null : `${question.indicatorCode.toLowerCase()}-mismatch`,
      answeredAt: new Date().toISOString(),
    });

    db.learningHistory.push({
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId: user.id,
      missionId: question.missionId,
      competencyId: question.competencyId,
      eventType: 'quiz_answer',
      scoreDelta: isCorrect ? question.points : 0,
      summary: `${isCorrect ? 'Benar' : 'Perlu perbaikan'} pada indikator ${question.indicatorCode}.`,
      recordedAt: new Date().toISOString(),
    });

    // Small XP reward for quiz engagement (separated from competency mastery!)
    const progress = db.playerProgress.find((p) => p.studentId === user.id);
    let xpAwarded = 0;
    if (progress && isCorrect && priorAttempts === 0) {
      xpAwarded = 25;
      progress.xp += xpAwarded;
      progress.coins += 10;
      progress.updatedAt = new Date().toISOString();
    }

    const correctOption = question.options.find((o) => o.isCorrect);

    return {
      status: 200 as const,
      data: {
        isCorrect,
        correctOptionKey: correctOption?.optionKey,
        explanation: question.explanation,
        xpAwarded,
      },
    };
  });

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result.data);
}
