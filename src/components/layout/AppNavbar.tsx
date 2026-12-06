'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Coins,
  Compass,
  Cpu,
  Flame,
  Gamepad2,
  LogIn,
  LogOut,
  Shield,
  Sparkles,
  Trophy,
  Users,
  GraduationCap,
} from 'lucide-react';
import type { PlayerProgress, UserProfile } from '@/types';

interface MeResponse {
  mode: 'DEMO' | 'SUPABASE';
  user: UserProfile | null;
  progress: (PlayerProgress & { nextLevelXp: number }) | null;
}

export function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [data, setData] = useState<MeResponse | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: MeResponse) => {
        if (active) setData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setData((prev) => (prev ? { ...prev, user: null, progress: null } : null));
    router.push('/login');
    router.refresh();
  };

  const user = data?.user ?? null;
  const progress = data?.progress ?? null;

  const navLinks = [
    { href: '/game', label: 'Kota Digital', icon: Gamepad2 },
    { href: '/missions', label: 'Misi', icon: Compass },
    { href: '/simulate', label: 'Simulasi', icon: Cpu },
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/multiplayer', label: 'Multiplayer', icon: Users },
    { href: '/analytics', label: 'Kompetensiku', icon: BarChart3 },
  ];

  if (user?.role === 'guru' || user?.role === 'super_admin') {
    navLinks.push({ href: '/teacher', label: 'Dashboard Guru', icon: GraduationCap });
  }
  if (user?.role === 'super_admin') {
    navLinks.push({ href: '/admin', label: 'Super Admin', icon: Shield });
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 font-black text-slate-950 shadow-lg shadow-cyan-500/20">
              ND
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-wide text-white">
                  NETWORK DETECTIVE
                </span>
                {data?.mode === 'DEMO' && (
                  <span
                    title="Berjalan menggunakan database lokal persisten karena Supabase belum dikonfigurasi"
                    className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300"
                  >
                    DEMO DB
                  </span>
                )}
              </div>
              <p className="text-[10px] text-cyan-300/80">Digital City Adventure · SMK TJKT</p>
            </div>
          </Link>
        </div>

        <nav className="flex flex-wrap items-center gap-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {progress && (
                <div className="hidden items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1 text-xs md:flex">
                  <span className="flex items-center gap-1 font-bold text-cyan-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Lv.{progress.level} ({progress.xp} XP)
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="flex items-center gap-1 font-semibold text-amber-300">
                    <Coins className="h-3.5 w-3.5" />
                    {progress.coins}
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="flex items-center gap-1 text-orange-300">
                    <Flame className="h-3.5 w-3.5" />
                    {progress.streakDays}h
                  </span>
                </div>
              )}

              <Link
                href="/character"
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/50"
              >
                {user.fullName.split(' ')[0]} ·{' '}
                <span className="uppercase text-cyan-400">{user.role}</span>
              </Link>

              <button
                onClick={handleLogout}
                title="Keluar"
                className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
            >
              <LogIn className="h-3.5 w-3.5" />
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
