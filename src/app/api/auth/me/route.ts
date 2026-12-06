import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { isSupabaseConfigured, readLocalDb } from '@/lib/db/localStore';
import { xpForNextLevel } from '@/lib/gamification/rewardEngine';

export async function GET() {
  const user = await getCurrentUser();
  const mode = isSupabaseConfigured() ? 'SUPABASE' : 'DEMO';

  if (!user) {
    return NextResponse.json({ user: null, mode }, { status: 200 });
  }

  const db = readLocalDb();
  const progress = db.playerProgress.find((p) => p.studentId === user.id) ?? null;
  const inventory = db.inventory.filter((i) => i.studentId === user.id);
  const unlockedCodes = db.unlockedAchievements
    .filter((u) => u.studentId === user.id)
    .map((u) => u.code);
  const achievements = db.achievements.map((a) => ({
    ...a,
    unlocked: unlockedCodes.includes(a.code),
  }));

  return NextResponse.json({
    mode,
    user,
    progress: progress
      ? {
          ...progress,
          nextLevelXp: xpForNextLevel(progress.level),
        }
      : null,
    inventory,
    achievements,
  });
}
