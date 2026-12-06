import { describe, expect, it } from 'vitest';
import { createInitialSeedState } from '@/lib/seed/seedData';
import { signSessionToken, verifySessionToken } from '@/lib/auth/session';

describe('Security, RBAC & Answer Key Protection', () => {
  it('signs and verifies HMAC session tokens and rejects tampered tokens', () => {
    const token = signSessionToken('user-123', 'siswa');
    const verified = verifySessionToken(token);
    expect(verified?.userId).toBe('user-123');
    expect(verified?.role).toBe('siswa');

    const tampered = token.slice(0, -3) + 'xxx';
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it('seed questions store answer keys server-side with exactly one correct option', () => {
    const seed = createInitialSeedState();
    for (const q of seed.questions) {
      const correctOpts = q.options.filter((o) => o.isCorrect);
      expect(correctOpts.length).toBe(1);
    }
  });
});
