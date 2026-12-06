import crypto from 'crypto';
import { cookies } from 'next/headers';
import { readLocalDb } from '@/lib/db/localStore';
import type { UserProfile, UserRole } from '@/types';

export const SESSION_COOKIE_NAME = 'nd_session';

function getSecret(): string {
  return process.env.AUTH_SESSION_SECRET || 'dev-network-detective-local-secret-key';
}

export interface SessionPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(userId: string, role: UserRole): string {
  const payload: SessionPayload = {
    userId,
    role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!payload.userId || !payload.role || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(rawToken);
  if (!session) return null;

  const db = readLocalDb();
  const profile = db.profiles.find((p) => p.id === session.userId && p.isActive);
  if (!profile) return null;

  // Strip passwordHash before returning
  const { passwordHash: _, ...safeProfile } = profile;
  void _;
  return safeProfile;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<UserProfile | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (!allowedRoles.includes(user.role)) return null;
  return user;
}
