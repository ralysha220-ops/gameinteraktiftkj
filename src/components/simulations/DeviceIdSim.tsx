'use client';

import React, { useState } from 'react';
import { Cpu } from 'lucide-react';

interface DeviceIdSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

const DEVICES = [
  { id: 'router', name: 'Router' },
  { id: 'switch', name: 'Switch Manageable' },
  { id: 'hub', name: 'Hub Ethernet' },
  { id: 'ap', name: 'Access Point' },
  { id: 'modem', name: 'Modem / ONT' },
  { id: 'server', name: 'Server Layanan' },
  { id: 'nic', name: 'NIC (Network Interface Card)' },
  { id: 'fiber', name: 'Kabel Fiber Optic' },
];

const ROLES = [
  { value: 'layer3-routing', label: 'Meneruskan paket IP antar-jaringan berbeda (Layer 3)' },
  { value: 'layer2-mac', label: 'Forwarding frame berdasarkan MAC Address (Layer 2)' },
  { value: 'layer1-broadcast', label: 'Repeater multi-port broadcast tanpa tabel MAC (Layer 1)' },
  { value: 'wireless-bridge', label: 'Menghubungkan perangkat nirkabel (Wi-Fi) ke jaringan kabel' },
  { value: 'wan-modulation', label: 'Modulasi/demodulasi sinyal ISP (DSL/Fiber) ke jaringan lokal' },
  { value: 'service-provider', label: 'Menyediakan layanan terpusat (DHCP, DNS, Web, File)' },
  { value: 'host-interface', label: 'Antarmuka fisik komputer dengan alamat MAC unik' },
  { value: 'long-distance-light', label: 'Transmisi pulsa cahaya jarak jauh (>100m, bebas interferensi EMI)' },
];

export function DeviceIdSim({ onSubmit, submitting }: DeviceIdSimProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answeredCount = Object.values(answers).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-xs text-cyan-200">
        <span>
          Identifikasi seluruh <strong>8 perangkat & media inti</strong> Lab TJKT. Syarat lulus
          minimal 7/8 benar (≥ 85%).
        </span>
        <span className="font-mono font-bold text-amber-300">{answeredCount}/8 terisi</span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {DEVICES.map((d) => (
          <div
            key={d.id}
            className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-cyan-300">
                <Cpu className="h-4 w-4" />
              </div>
              <div className="text-sm font-bold text-white">{d.name}</div>
            </div>

            <select
              value={answers[d.id] ?? ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [d.id]: e.target.value }))}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
            >
              <option value="">-- Pilih Fungsi Teknis yang Tepat --</option>
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <button
        disabled={submitting || answeredCount < 8}
        onClick={() => onSubmit({ answers })}
        className="rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:opacity-40"
      >
        {submitting ? 'Memvalidasi di Server...' : 'Validasi Identifikasi 8 Perangkat'}
      </button>
    </div>
  );
}
