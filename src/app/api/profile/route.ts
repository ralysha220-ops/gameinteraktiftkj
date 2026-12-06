import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth/session';
import { mutateLocalDb } from '@/lib/db/localStore';

const ProfileUpdateSchema = z.object({
  avatarId: z.enum(['scout', 'architect', 'netops', 'cyberguard']).optional(),
  avatarConfig: z
    .object({
      jacketColor: z.string().min(4).max(20),
      visor: z.enum(['cyber', 'classic', 'tactical']),
    })
    .optional(),
  equipItemCode: z.string().optional(),
  position: z
    .object({
      area: z.string(),
      x: z.number().min(0).max(2400),
      y: z.number().min(0).max(1600),
    })
    .optional(),
});

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Input tidak valid', details: parsed.error.flatten() }, { status: 400 });
  }

  const updated = mutateLocalDb((db) => {
    const profile = db.profiles.find((p) => p.id === user.id);
    if (!profile) return null;

    if (parsed.data.avatarId) profile.avatarId = parsed.data.avatarId;
    if (parsed.data.avatarConfig) profile.avatarConfig = parsed.data.avatarConfig;

    if (parsed.data.equipItemCode) {
      db.inventory
        .filter((i) => i.studentId === user.id)
        .forEach((item) => {
          item.equipped = item.itemCode === parsed.data.equipItemCode;
        });
    }

    if (parsed.data.position) {
      const progress = db.playerProgress.find((p) => p.studentId === user.id);
      if (progress) {
        progress.currentArea = parsed.data.position.area;
        progress.posX = Math.round(parsed.data.position.x);
        progress.posY = Math.round(parsed.data.position.y);
        progress.updatedAt = new Date().toISOString();
      }
    }

    const { passwordHash: _, ...safe } = profile;
    void _;
    return safe;
  });

  if (!updated) {
    return NextResponse.json({ error: 'Profil tidak ditemukan' }, { status: 404 });
  }

  return NextResponse.json({ user: updated });
}
