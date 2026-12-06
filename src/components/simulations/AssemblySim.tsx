'use client';

import React, { useState } from 'react';
import { Cable, CheckCircle2 } from 'lucide-react';

interface AssemblySimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

const LINKS = [
  { id: 'pc-to-switch', label: 'Hubungkan PC Lab 1–20 ke Switch Utama (Kabel UTP Straight)' },
  { id: 'switch-to-router', label: 'Hubungkan Switch Lab ke Router Gateway (UTP / Uplink)' },
  { id: 'fiber-backbone', label: 'Pasang Backbone Fiber Optic antar Gedung (250 meter)' },
  { id: 'router-to-isp', label: 'Hubungkan Port WAN Router ke Modem/ISP Internet' },
  { id: 'pc-direct-isp', label: 'Hubungkan PC Siswa langsung ke ISP (Tidak Disarankan)' },
];

export function AssemblySim({ onSubmit, submitting }: AssemblySimProps) {
  const [selected, setSelected] = useState<string[]>(['pc-to-switch']);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-xs text-cyan-200">
        Rakit jalur fisik jaringan Lab Komputer hingga terhubung ke Internet ISP dan gedung server
        sejauh 250 meter. Aktifkan hanya koneksi yang valid!
      </div>

      <div className="space-y-2.5">
        {LINKS.map((item) => {
          const active = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-xs transition ${
                active
                  ? 'border-emerald-400/60 bg-emerald-950/30 text-emerald-100'
                  : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Cable className="h-4 w-4 text-cyan-400" />
                {item.label}
              </span>
              {active && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            </button>
          );
        })}
      </div>

      <button
        disabled={submitting}
        onClick={() => onSubmit({ connections: selected })}
        className="rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
      >
        {submitting ? 'Menguji Link Fisik...' : 'Uji Perakitan Jaringan'}
      </button>
    </div>
  );
}
