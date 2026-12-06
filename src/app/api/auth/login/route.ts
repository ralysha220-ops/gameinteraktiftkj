import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readLocalDb } from '@/lib/db/localStore';
import { hashPassword } from '@/lib/seed/seedData';
import { SESSION_COOKIE_NAME, signSessionToken } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/validation/rateLimit';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  const rl = checkRateLimit(`login:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Terlalu banyak percobaan login. Coba lagi sebentar.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Format email atau password tidak valid.' }, { status: 400 });
    }

    const db = readLocalDb();
    const user = db.profiles.find(
      (p) => p.email.toLowerCase() === parsed.data.email.toLowerCase() && p.isActive
    );

    if (!user || user.passwordHash !== hashPassword(parsed.data.password)) {
      return NextResponse.json({ error: 'Email atau password salah.' }, { status: 401 });
    }

    const token = signSessionToken(user.id, user.role);
    const { passwordHash: _, ...safeUser } = user;
    void _;

    const res = NextResponse.json({ user: safeUser });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak dapat diproses.' }, { status: 400 });
  }
}
