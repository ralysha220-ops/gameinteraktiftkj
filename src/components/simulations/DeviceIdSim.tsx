'use client';

import React, { useState } from 'react';
import { Cpu } from 'lucide-react';

interface DeviceIdSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

const DEVICES = [
  { id: 'router', name: 'Router', hint: 'Bekerja di Layer 3 (IP) antar jaringan berbeda' },
  { id: 'switch', name: 'Switch', hint: 'Bekerja di Layer 2 (MAC Address) dalam satu LAN' },
  { id: 'hub', name: 'Hub', hint: 'Meneruskan sinyal ke semua port secara broadcast (Layer 1)' },
  { id: 'ap', name: 'Access Point', hint: 'Menghubungkan perangkat nirkabel (Wi-Fi) ke LAN kabel' },
  { id: 'fiber', name: 'Kabel Fiber Optic', hint: 'Media cahaya berkecepatan tinggi untuk jarak > 100 meter' },
];

const ROLES = [
  { value: 'layer3-routing', label: 'Routing Paket IP Antar-Jaringan (Layer 3)' },
  { value: 'layer2-mac', label: 'Forwarding Frame Berdasarkan MAC Address (Layer 2)' },
  { value: 'layer1-broadcast', label: 'Repeater Multi-Port Broadcast (Layer 1)' },
  { value: 'wireless-bridge', label: 'Jembatan Jaringan Nirkabel Wi-Fi ke LAN' },
  { value: 'long-distance-light', label: 'Transmisi Cahaya Jarak Jauh (>100m, Tahan EMI)' },
];

export function DeviceIdSim({ onSubmit, submitting }: DeviceIdSimProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-xs text-cyan-200">
        Cocokkan setiap perangkat/media jaringan di Lab Komputer dengan fungsi teknisnya yang tepat.
      </div>

      <div className="space-y-3">
        {DEVICES.map((d) => (
          <div
            key={d.id}
            className="grid items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 md:grid-cols-2"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-cyan-300">
                <Cpu className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">{d.name}</div>
                <div className="text-[11px] text-slate-400">Identifikasi fungsi utama</div>
              </div>
            </div>

            <select
              value={answers[d.id] ?? ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [d.id]: e.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
            >
              <option value="">-- Pilih Fungsi Perangkat --</option>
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
        disabled={submitting}
        onClick={() => onSubmit({ answers })}
        className="rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
      >
        {submitting ? 'Memvalidasi di Server...' : 'Validasi Identifikasi Perangkat'}
      </button>
    </div>
  );
}
