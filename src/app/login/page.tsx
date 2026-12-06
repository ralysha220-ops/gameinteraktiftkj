'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, ShieldCheck, UserCheck } from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    label: 'Siswa — Raka Pratama (XI TJKT 1)',
    email: 'raka.siswa@digitalcity.sch.id',
    role: 'siswa',
    redirect: '/game',
  },
  {
    label: 'Siswa — Nadia Kusuma (XI TJKT 1)',
    email: 'nadia.siswa@digitalcity.sch.id',
    role: 'siswa',
    redirect: '/analytics',
  },
  {
    label: 'Guru — Bu Ratna Wijaya, S.Kom',
    email: 'guru.tjkt@digitalcity.sch.id',
    role: 'guru',
    redirect: '/teacher',
  },
  {
    label: 'Super Admin — Pak Surya',
    email: 'admin@digitalcity.sch.id',
    role: 'super_admin',
    redirect: '/admin',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('raka.siswa@digitalcity.sch.id');
  const [password, setPassword] = useState('DigitalCity2026!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (targetEmail: string, targetPass: string, redirectPath?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, password: targetPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal login');
        return;
      }
      const fallbackPath =
        data.user.role === 'super_admin'
          ? '/admin'
          : data.user.role === 'guru'
          ? '/teacher'
          : '/game';
      router.push(redirectPath || fallbackPath);
      router.refresh();
    } catch {
      setError('Tidak dapat menghubungi server autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-6 py-8 md:grid-cols-2">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/85 p-7 shadow-xl">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">Masuk ke Network Detective</h1>
            <p className="text-xs text-slate-400">Role-Based Access Control (Siswa / Guru / Admin)</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            performLogin(email, password);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Email Sekolah</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-cyan-400 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
          >
            {loading ? 'Memverifikasi...' : 'Masuk'}
          </button>
        </form>
      </div>

      <div className="rounded-3xl border border-amber-500/30 bg-slate-900/75 p-7">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-amber-400" />
          <h2 className="text-base font-extrabold text-white">Akses Cepat Akun Seed (DEMO)</h2>
        </div>
        <p className="mb-4 text-xs text-slate-400">
          Password default seluruh akun seed adalah{' '}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300">DigitalCity2026!</code>.
          Klik salah satu akun di bawah untuk menguji alur role tersebut:
        </p>

        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              disabled={loading}
              onClick={() => {
                setEmail(acc.email);
                setPassword('DigitalCity2026!');
                performLogin(acc.email, 'DigitalCity2026!', acc.redirect);
              }}
              className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-left transition hover:border-cyan-400/50 hover:bg-slate-800/80"
            >
              <div>
                <div className="text-xs font-bold text-white">{acc.label}</div>
                <div className="text-[11px] text-slate-400">{acc.email}</div>
              </div>
              <UserCheck className="h-4 w-4 text-cyan-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
