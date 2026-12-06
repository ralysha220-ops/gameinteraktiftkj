import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth/session';
import { mutateLocalDb, readLocalDb } from '@/lib/db/localStore';
import { hashPassword } from '@/lib/seed/seedData';

export async function GET() {
  const admin = await requireRole(['super_admin']);
  if (!admin) {
    return NextResponse.json({ error: 'Akses khusus Super Admin' }, { status: 403 });
  }

  const db = readLocalDb();
  const safeUsers = db.profiles.map(({ passwordHash: _, ...rest }) => {
    void _;
    return rest;
  });

  return NextResponse.json({
    schools: db.schools,
    users: safeUsers,
    classes: db.classes,
    materials: db.materials,
    stats: {
      totalSchools: db.schools.length,
      totalTeachers: safeUsers.filter((u) => u.role === 'guru').length,
      totalStudents: safeUsers.filter((u) => u.role === 'siswa').length,
      totalAnswersRecorded: db.studentAnswers.length,
      totalSimulationsRecorded: db.simulationAttempts.length,
    },
  });
}

const CreateUserSchema = z.object({
  action: z.enum(['create_user', 'toggle_user_status', 'create_school']),
  fullName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  role: z.enum(['guru', 'siswa']).optional(),
  userId: z.string().optional(),
  schoolName: z.string().min(3).optional(),
  city: z.string().min(2).optional(),
});

export async function POST(req: Request) {
  const admin = await requireRole(['super_admin']);
  if (!admin) {
    return NextResponse.json({ error: 'Akses khusus Super Admin' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = CreateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Input Super Admin tidak valid' }, { status: 400 });
  }

  const result = mutateLocalDb((db) => {
    if (parsed.data.action === 'create_user' && parsed.data.email && parsed.data.fullName && parsed.data.role) {
      if (db.profiles.some((p) => p.email.toLowerCase() === parsed.data.email!.toLowerCase())) {
        return { error: 'Email sudah terdaftar' };
      }
      const id = `user-${Date.now()}`;
      const now = new Date().toISOString();
      db.profiles.push({
        id,
        schoolId: db.schools[0].id,
        email: parsed.data.email,
        fullName: parsed.data.fullName,
        role: parsed.data.role,
        avatarId: parsed.data.role === 'guru' ? 'netops' : 'scout',
        avatarConfig: { jacketColor: '#06b6d4', visor: 'cyber' },
        passwordHash: hashPassword('DigitalCity2026!'),
        isActive: true,
        createdAt: now,
      });
      if (parsed.data.role === 'siswa' && db.classes[0]) {
        db.classMembers.push({ classId: db.classes[0].id, studentId: id, joinedAt: now });
        db.playerProgress.push({
          studentId: id,
          xp: 0,
          coins: 50,
          level: 1,
          streakDays: 1,
          lastActiveDate: now.slice(0, 10),
          currentArea: 'networking-village',
          posX: 280,
          posY: 260,
          unlockedAreas: ['networking-village', 'computer-laboratory'],
          completedMissions: [],
          dailyMissionCompleted: false,
          weeklyChallengeProgress: 0,
          updatedAt: now,
        });
      }
      return { ok: true };
    }

    if (parsed.data.action === 'toggle_user_status' && parsed.data.userId) {
      const target = db.profiles.find((p) => p.id === parsed.data.userId);
      if (target && target.role !== 'super_admin') {
        target.isActive = !target.isActive;
      }
      return { ok: true };
    }

    if (parsed.data.action === 'create_school' && parsed.data.schoolName && parsed.data.city) {
      db.schools.push({
        id: `school-${Date.now()}`,
        name: parsed.data.schoolName,
        npsn: String(20260000 + db.schools.length + 1),
        city: parsed.data.city,
        province: 'Indonesia',
      });
      return { ok: true };
    }

    return { error: 'Aksi tidak valid' };
  });

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result);
}
