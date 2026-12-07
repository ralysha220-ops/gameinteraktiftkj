'use client';

import React, { useState } from 'react';
import { Cable, CheckCircle2 } from 'lucide-react';

interface AssemblySimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

const LINKS = [
  { id: 'pc-to-switch-utp', label: 'PC Siswa 1–20 -> Port Access Switch (UTP Cat6 Straight)' },
  { id: 'hub-replace-switch', label: 'Ganti Switch Lab dengan Hub 24-Port untuk mengurangi collision' },
  { id: 'switch-to-ap-poe', label: 'Switch PoE -> Access Point Koridor (UTP Cat6)' },
  { id: 'utp-250m-backbone', label: 'Tarik Kabel UTP Cat5e sepanjang 250 meter ke Gedung Server' },
  { id: 'building-fiber-sm', label: 'Backbone Antar-Gedung (250m) -> Port SFP+ dengan Fiber Optic Single-Mode' },
  { id: 'switch-to-router-uplink', label: 'Switch Core -> Interface LAN Core Router (Uplink)' },
  { id: 'router-to-modem-wan', label: 'Port WAN Core Router -> Modem / ONT ISP Internet' },
  { id: 'pc-direct-isp', label: 'Hubungkan langsung PC Admin ke Modem ISP tanpa Router/Firewall' },
];

export function AssemblySim({ onSubmit, submitting }: AssemblySimProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-xs text-cyan-200">
        <strong>Tantangan Perakitan Fisik Lab TJKT:</strong> Pilih <strong>hanya 5 koneksi valid</strong>{' '}
        (terdapat 3 jebakan konfigurasi berbahaya/tidak sesuai standar jarak & layer!).
      </div>

      <div className="space-y-2">
        {LINKS.map((item) => {
          const active = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-xs transition ${
                active
                  ? 'border-cyan-400 bg-cyan-950/35 text-cyan-100'
                  : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Cable className="h-4 w-4 shrink-0 text-cyan-400" />
                {item.label}
              </span>
              {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />}
            </button>
          );
        })}
      </div>

      <button
        disabled={submitting || selected.length === 0}
        onClick={() => onSubmit({ connections: selected })}
        className="rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:opacity-40"
      >
        {submitting ? 'Menguji Link Fisik...' : `Uji Perakitan (${selected.length} dipilih)`}
      </button>
    </div>
  );
}
