import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/session';
import { readLocalDb } from '@/lib/db/localStore';
import { computeStudentCompetencyScores } from '@/lib/analytics/competencyEngine';

export async function GET() {
  const teacher = await requireRole(['guru', 'super_admin']);
  if (!teacher) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = readLocalDb();
  const activeClass = db.classes[0];
  const memberIds = activeClass
    ? db.classMembers.filter((m) => m.classId === activeClass.id).map((m) => m.studentId)
    : [];
  const students = db.profiles.filter((p) => memberIds.includes(p.id) && p.role === 'siswa');

  const header = [
    'Nama Siswa',
    'Email',
    'Kelas',
    'XP',
    'Level',
    ...db.competencies.map((c) => `${c.name} (%)`),
  ];

  const lines = [header.join(',')];

  for (const st of students) {
    const prog = db.playerProgress.find((p) => p.studentId === st.id);
    const scores = computeStudentCompetencyScores(
      st.id,
      db.competencies,
      db.studentAnswers,
      db.simulationAttempts,
      activeClass?.competencyThresholds
    );

    const row = [
      `"${st.fullName.replace(/"/g, '""')}"`,
      st.email,
      activeClass?.name ?? '-',
      String(prog?.xp ?? 0),
      String(prog?.level ?? 1),
      ...db.competencies.map((comp) => {
        const sc = scores.find((s) => s.competencyId === comp.id);
        return sc && sc.evidenceCount > 0 ? String(sc.score) : 'N/A';
      }),
    ];
    lines.push(row.join(','));
  }

  // Add UTF-8 BOM so Microsoft Excel / LibreOffice Calc opens Indonesian characters cleanly
  const csvContent = '\uFEFF' + lines.join('\r\n');

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="laporan-kompetensi-${activeClass?.inviteCode ?? 'tjkt'}.csv"`,
    },
  });
}
