'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, Shield, UserPlus, Users } from 'lucide-react';
import { ErrorState, LoadingState } from '@/components/ui/StatePanel';
import type { School, UserProfile } from '@/types';

interface AdminPayload {
  schools: School[];
  users: UserProfile[];
  stats: {
    totalSchools: number;
    totalTeachers: number;
    totalStudents: number;
    totalAnswersRecorded: number;
    totalSimulationsRecorded: number;
  };
}

export default function SuperAdminPage() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'guru' | 'siswa'>('guru');
  const [schoolName, setSchoolName] = useState('');
  const [city, setCity] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard');
      if (!res.ok) throw new Error('Halaman ini khusus Super Admin.');
      setData(await res.json());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/dashboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_user', fullName, email, role }),
    });
    if (res.ok) {
      setFullName('');
      setEmail('');
      loadData();
    }
  };

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/dashboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_school', schoolName, city }),
    });
    if (res.ok) {
      setSchoolName('');
      setCity('');
      loadData();
    }
  };

  const toggleUser = async (userId: string) => {
    await fetch('/api/admin/dashboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_user_status', userId }),
    });
    loadData();
  };

  if (loading) return <LoadingState message="Memuat Panel Super Admin..." />;
  if (error || !data) {
    return (
      <div className="space-y-4">
        <ErrorState message={error || 'Akses ditolak'} />
        <div className="text-center">
          <Link href="/login" className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-slate-950">
            Login sebagai Super Admin
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-rose-300">
          <Shield className="h-4 w-4" /> Super Admin Control Center
        </span>
        <h1 className="text-2xl font-black text-white">Manajemen Sekolah, Guru & Sistem Global</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Sekolah Terdaftar</div>
          <div className="mt-1 text-2xl font-black text-white">{data.stats.totalSchools}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Akun Guru</div>
          <div className="mt-1 text-2xl font-black text-amber-300">{data.stats.totalTeachers}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Akun Siswa</div>
          <div className="mt-1 text-2xl font-black text-cyan-300">{data.stats.totalStudents}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
          <div className="text-xs text-slate-400">Bukti Evaluasi Tersimpan</div>
          <div className="mt-1 text-2xl font-black text-emerald-400">
            {data.stats.totalAnswersRecorded + data.stats.totalSimulationsRecorded}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleCreateUser} className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-cyan-300">
            <UserPlus className="h-4 w-4" /> Tambah Akun Guru / Siswa
          </h2>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nama Lengkap"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Sekolah"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as 'guru' | 'siswa')}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          >
            <option value="guru">Role: Guru</option>
            <option value="siswa">Role: Siswa</option>
          </select>
          <button type="submit" className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black text-slate-950">
            Buat Akun
          </button>
        </form>

        <form onSubmit={handleCreateSchool} className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <Building2 className="h-4 w-4" /> Tambah Sekolah SMK Mitra
          </h2>
          <input
            required
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            placeholder="Nama SMK"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Kota / Kabupaten"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <button type="submit" className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950">
            Tambah Sekolah
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          <Users className="h-4 w-4 text-cyan-300" /> Daftar Seluruh Pengguna
        </h2>
        <div className="divide-y divide-slate-800 text-xs">
          {data.users.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <span className="font-bold text-white">{u.fullName}</span>{' '}
                <span className="text-slate-400">({u.email})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-800 px-2 py-0.5 uppercase text-cyan-300">{u.role}</span>
                {u.role !== 'super_admin' && (
                  <button
                    onClick={() => toggleUser(u.id)}
                    className={`rounded-lg px-2.5 py-1 font-bold ${
                      u.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {u.isActive ? 'Aktif' : 'Nonaktif'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
