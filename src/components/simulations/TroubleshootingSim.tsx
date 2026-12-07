'use client';

import React, { useState } from 'react';
import { ArrowDown, ArrowUp, ShieldAlert, Trash2 } from 'lucide-react';
import type { FirewallRule } from '@/lib/network/firewallValidator';

interface TroubleshootingSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

const INITIAL_BROKEN_ACL: FirewallRule[] = [
  {
    id: 'r-any',
    action: 'ALLOW',
    protocol: 'ANY',
    port: 'ANY',
    sourceCidr: '0.0.0.0/0',
    description: 'Rule Darurat Teknisi Lama (Terlalu Terbuka!)',
    enabled: true,
  },
  {
    id: 'r-telnet',
    action: 'ALLOW',
    protocol: 'TCP',
    port: 23,
    sourceCidr: '0.0.0.0/0',
    description: 'Remote Telnet Tanpa Enkripsi',
    enabled: true,
  },
  {
    id: 'r-mysql',
    action: 'ALLOW',
    protocol: 'TCP',
    port: 3306,
    sourceCidr: '0.0.0.0/0',
    description: 'Port Database MySQL Terbuka ke Publik',
    enabled: true,
  },
  {
    id: 'r-ssh-noc',
    action: 'ALLOW',
    protocol: 'TCP',
    port: 22,
    sourceCidr: '10.20.99.0/24',
    description: 'SSH Manajemen Terenkripsi khusus Subnet NOC (10.20.99.0/24)',
    enabled: false,
  },
  {
    id: 'r-https-student',
    action: 'ALLOW',
    protocol: 'TCP',
    port: 443,
    sourceCidr: '10.20.0.0/16',
    description: 'Akses Portal Akademik HTTPS (443) dari Jaringan Siswa',
    enabled: true,
  },
  {
    id: 'r-deny-attacker',
    action: 'DENY',
    protocol: 'ANY',
    port: 'ANY',
    sourceCidr: '203.0.113.77/32',
    description: 'Blokir IP Penyerang Brute-Force (203.0.113.77)',
    enabled: false,
  },
];

export function TroubleshootingSim({ onSubmit, submitting }: TroubleshootingSimProps) {
  const [rules, setRules] = useState<FirewallRule[]>(INITIAL_BROKEN_ACL);

  const moveRule = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= rules.length) return;
    const next = [...rules];
    [next[index], next[target]] = [next[target], next[index]];
    setRules(next);
  };

  const toggleEnabled = (id: string) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const toggleAction = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, action: r.action === 'ALLOW' ? 'DENY' : 'ALLOW' } : r))
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-xs text-rose-200">
        <strong>Audit Insiden Firewall (First-Match ACL):</strong> Server membaca aturan dari{' '}
        <strong>urutan #1 ke bawah</strong> lalu berhenti pada kecocokan pertama (default bawah ={' '}
        <code>DENY ALL</code>). Amankan jaringan agar:
        <ul className="mt-1 list-disc pl-5 text-[11px]">
          <li>IP penyerang <code>203.0.113.77</code>, Telnet (23), &amp; MySQL publik (3306) <strong>DITOLAK</strong>.</li>
          <li>SSH (22) <strong>HANYA</strong> diizinkan dari subnet NOC <code>10.20.99.0/24</code> (ditolak dari internet).</li>
          <li>Portal HTTPS (443) diizinkan untuk jaringan siswa <code>10.20.0.0/16</code>.</li>
        </ul>
      </div>

      <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950/85 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold text-amber-300">
          <ShieldAlert className="h-4 w-4" /> Tabel Aturan Firewall ACL (Urutkan &amp; Atur Status)
        </div>

        {rules.map((r, idx) => (
          <div
            key={r.id}
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
              r.enabled
                ? 'border-slate-700 bg-slate-900'
                : 'border-slate-800/60 bg-slate-950 opacity-50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono font-bold text-slate-400">#{idx + 1}</span>
              <button
                type="button"
                onClick={() => toggleAction(r.id)}
                className={`rounded px-2 py-0.5 font-mono text-[11px] font-black ${
                  r.action === 'ALLOW'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {r.action}
              </button>
              <span className="font-mono text-cyan-300">
                {r.protocol}:{r.port}
              </span>
              <span className="font-mono text-slate-300">dari {r.sourceCidr}</span>
              <span className="text-slate-400">— {r.description}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => moveRule(idx, -1)}
                className="rounded bg-slate-800 p-1 text-slate-300 hover:text-white"
                title="Naikkan Prioritas"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveRule(idx, 1)}
                className="rounded bg-slate-800 p-1 text-slate-300 hover:text-white"
                title="Turunkan Prioritas"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => toggleEnabled(r.id)}
                className={`flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-bold ${
                  r.enabled ? 'bg-rose-500/20 text-rose-200' : 'bg-emerald-500/20 text-emerald-200'
                }`}
              >
                <Trash2 className="h-3 w-3" />
                {r.enabled ? 'Matikan' : 'Aktifkan'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        disabled={submitting}
        onClick={() => onSubmit({ rules })}
        className="rounded-xl bg-rose-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-rose-300 disabled:opacity-50"
      >
        {submitting ? 'Menguji 5 Paket Simulasi...' : 'Uji Kebijakan ACL terhadap 5 Paket Serangan'}
      </button>
    </div>
  );
}
