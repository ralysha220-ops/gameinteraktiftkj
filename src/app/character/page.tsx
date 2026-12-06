'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Shield, Sparkles, User } from 'lucide-react';
import { LoadingState, ErrorState } from '@/components/ui/StatePanel';
import type { AchievementDef, InventoryItem, UserProfile } from '@/types';

const AVATARS = [
  { id: 'scout' as const, name: 'Packet Scout', role: 'Ahli Pengkabelan & LAN', color: '#06b6d4' },
  { id: 'architect' as const, name: 'Subnet Architect', role: 'Spesialis IPv4 & Routing', color: '#8b5cf6' },
  { id: 'netops' as const, name: 'NOC Commander', role: 'Operasi Server & VLAN', color: '#10b981' },
  { id: 'cyberguard' as const, name: 'Cyber Sentinel', role: 'Analis Firewall & Keamanan', color: '#ec4899' },
];

const JACKET_COLORS = ['#06b6d4', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];

export default function CharacterPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [achievements, setAchievements] = useState<(AchievementDef & { unlocked: boolean })[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user);
        setInventory(d.inventory ?? []);
        setAchievements(d.achievements ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Membuka loker Detektif Jaringan..." />;
  if (!user) {
    return (
      <div className="space-y-4">
        <ErrorState message="Silakan login untuk memilih dan menyesuaikan karakter Detektif Anda." />
        <div className="text-center">
          <Link href="/login" className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950">
            Ke Halaman Login
          </Link>
        </div>
      </div>
    );
  }

  const updateProfile = async (patch: Record<string, unknown>) => {
    setSaving(true);
    setSavedMsg(null);
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      setUser(data.user);
      setSavedMsg('Konfigurasi karakter disimpan ke database.');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Kustomisasi Karakter & Perlengkapan</h1>
          <p className="text-sm text-slate-400">Pilih identitas Network Detective Anda sebelum menjelajahi Kota Digital.</p>
        </div>
        <Link
          href="/game"
          className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-cyan-300"
        >
          Terjun ke Kota Digital
        </Link>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {savedMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-cyan-300">
            <User className="h-4 w-4" /> Pilih Kelas Karakter
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {AVATARS.map((av) => {
              const selected = user.avatarId === av.id;
              return (
                <button
                  key={av.id}
                  disabled={saving}
                  onClick={() => updateProfile({ avatarId: av.id })}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selected
                      ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400'
                      : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-black text-slate-950"
                      style={{ backgroundColor: av.color }}
                    >
                      {av.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-white">{av.name}</div>
                      <div className="text-xs text-slate-400">{av.role}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Warna Jaket Detektif
            </div>
            <div className="flex gap-3">
              {JACKET_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() =>
                    updateProfile({
                      avatarConfig: { ...user.avatarConfig, jacketColor: color },
                    })
                  }
                  className={`h-9 w-9 rounded-full border-2 transition ${
                    user.avatarConfig.jacketColor === color
                      ? 'scale-110 border-white'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-300">
              <Shield className="h-4 w-4" /> Equipment & Inventory
            </h2>
            {inventory.length === 0 ? (
              <p className="text-xs text-slate-400">Selesaikan misi untuk membuka peralatan teknisi.</p>
            ) : (
              <div className="space-y-2">
                {inventory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">{item.itemName}</div>
                      <div className="text-[11px] text-slate-400">{item.itemType}</div>
                    </div>
                    <button
                      onClick={() => updateProfile({ equipItemCode: item.itemCode })}
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        item.equipped
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {item.equipped ? 'Dipakai' : 'Pakai'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-cyan-300">
              <Award className="h-4 w-4" /> Badge & Achievement
            </h2>
            <div className="space-y-2">
              {achievements.map((ach) => (
                <div
                  key={ach.code}
                  className={`rounded-xl border p-3 text-xs ${
                    ach.unlocked
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                      : 'border-slate-800 bg-slate-950/60 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" />
                      {ach.title}
                    </span>
                    <span>+{ach.xpBonus} XP</span>
                  </div>
                  <p className="mt-1 text-[11px] opacity-80">{ach.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
