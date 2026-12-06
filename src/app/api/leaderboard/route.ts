import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { readLocalDb } from '@/lib/db/localStore';
import { computeStudentCompetencyScores } from '@/lib/analytics/competencyEngine';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') ?? 'top_xp';
  const period = searchParams.get('period') ?? 'weekly';
  const scope = searchParams.get('scope') ?? 'class';

  const db = readLocalDb();
  const students = db.profiles.filter((p) => p.role === 'siswa' && p.isActive);

  // Check teacher privacy setting for student's class
  let leaderboardHidden = false;
  if (user?.role === 'siswa') {
    const member = db.classMembers.find((m) => m.studentId === user.id);
    const cls = member ? db.classes.find((c) => c.id === member.classId) : null;
    if (cls && !cls.leaderboardVisible && scope === 'class') {
      leaderboardHidden = true;
    }
  }

  if (leaderboardHidden) {
    return NextResponse.json({
      hiddenByTeacher: true,
      category,
      period,
      scope,
      entries: [],
      message: 'Guru menonaktifkan leaderboard publik kelas sementara untuk kenyamanan belajar.',
    });
  }

  const rows = students.map((student) => {
    const prog = db.playerProgress.find((p) => p.studentId === student.id);
    const scores = computeStudentCompetencyScores(
      student.id,
      db.competencies,
      db.studentAnswers,
      db.simulationAttempts
    );
    const assessed = scores.filter((s) => s.evidenceCount > 0);
    const avgCompetency =
      assessed.length > 0
        ? Math.round(assessed.reduce((acc, s) => acc + s.score, 0) / assessed.length)
        : 0;

    const studentSims = db.simulationAttempts.filter((s) => s.studentId === student.id && s.isSuccess);
    const avgSolveSec =
      studentSims.length > 0
        ? Math.round(studentSims.reduce((acc, s) => acc + s.timeSpentSec, 0) / studentSims.length)
        : 999;

    const achCount = db.unlockedAchievements.filter((u) => u.studentId === student.id).length;
    const member = db.classMembers.find((m) => m.studentId === student.id);
    const cls = member ? db.classes.find((c) => c.id === member.classId) : null;

    return {
      studentId: student.id,
      fullName: student.fullName,
      avatarId: student.avatarId,
      className: cls?.name ?? 'Umum',
      gradeLevel: cls?.gradeLevel ?? 'XI',
      xp: prog?.xp ?? 0,
      level: prog?.level ?? 1,
      coins: prog?.coins ?? 0,
      streakDays: prog?.streakDays ?? 0,
      completedMissions: prog?.completedMissions.length ?? 0,
      achievementCount: achCount,
      avgCompetency,
      avgSolveSec,
      detectiveScore: (prog?.completedMissions.length ?? 0) * 100 + achCount * 50,
    };
  });

  if (category === 'best_class') {
    const classEntries = db.classes.map((cls) => {
      const memberIds = db.classMembers.filter((m) => m.classId === cls.id).map((m) => m.studentId);
      const classStudents = rows.filter((r) => memberIds.includes(r.studentId));
      const totalXp = classStudents.reduce((acc, s) => acc + s.xp, 0);
      const avgComp =
        classStudents.length > 0
          ? Math.round(classStudents.reduce((acc, s) => acc + s.avgCompetency, 0) / classStudents.length)
          : 0;
      return {
        rank: 1,
        id: cls.id,
        label: cls.name,
        subtitle: `${classStudents.length} Siswa · Angkatan ${cls.gradeLevel}`,
        metricValue: totalXp,
        metricUnit: 'Total XP',
        competencyAvg: avgComp,
      };
    });
    return NextResponse.json({
      hiddenByTeacher: false,
      rankingType: 'game',
      category,
      period,
      scope,
      entries: classEntries.sort((a, b) => b.metricValue - a.metricValue),
    });
  }

  const sorted = [...rows].sort((a, b) => {
    switch (category) {
      case 'network_master':
        return b.avgCompetency - a.avgCompetency;
      case 'best_detective':
        return b.detectiveScore - a.detectiveScore;
      case 'fastest_solver':
        return a.avgSolveSec - b.avgSolveSec;
      case 'most_consistent':
        return b.streakDays - a.streakDays;
      case 'top_xp':
      default:
        return b.xp - a.xp;
    }
  });

  const entries = sorted.map((item, idx) => {
    let metricValue = item.xp;
    let metricUnit = 'XP';
    if (category === 'network_master') {
      metricValue = item.avgCompetency;
      metricUnit = '% Mastery';
    } else if (category === 'best_detective') {
      metricValue = item.detectiveScore;
      metricUnit = 'Poin Investigasi';
    } else if (category === 'fastest_solver') {
      metricValue = item.avgSolveSec === 999 ? 0 : item.avgSolveSec;
      metricUnit = 'dtk/sim';
    } else if (category === 'most_consistent') {
      metricValue = item.streakDays;
      metricUnit = 'Hari Streak';
    }

    return {
      rank: idx + 1,
      id: item.studentId,
      label: item.fullName,
      subtitle: `${item.className} · Lv.${item.level} · ${item.completedMissions} Misi`,
      avatarId: item.avatarId,
      metricValue,
      metricUnit,
      competencyAvg: item.avgCompetency,
      xp: item.xp,
    };
  });

  return NextResponse.json({
    hiddenByTeacher: false,
    rankingType: category === 'network_master' ? 'competency' : 'game',
    category,
    period,
    scope,
    entries,
  });
}
