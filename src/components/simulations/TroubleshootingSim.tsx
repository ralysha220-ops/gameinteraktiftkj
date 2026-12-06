'use client';

import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';

interface TroubleshootingSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

export function TroubleshootingSim({ onSubmit, submitting }: TroubleshootingSimProps) {
  const [disableTelnet, setDisableTelnet] = useState(false);
  const [enableSsh, setEnableSsh] = useState(false);
  const [blockAttackerIp, setBlockAttackerIp] = useState(false);
  const [denyBeforeAllow, setDenyBeforeAllow] = useState(false);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-xs text-rose-200">
        <strong>Audit Insiden Cyber Security Center:</strong> Log firewall mendeteksi percobaan
        brute-force dari <code className="font-mono">203.0.113.77</code> pada port Telnet (23) dan
        aturan ACL belum memblokirnya karena <code>ALLOW ANY</code> berada di baris paling atas.
      </div>

      <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-xs">
        <div className="mb-2 flex items-center gap-2 font-bold text-amber-300">
          <ShieldAlert className="h-4 w-4" /> Tindakan Perbaikan Keamanan Jaringan:
        </div>

        {[
          {
            checked: disableTelnet,
            toggle: () => setDisableTelnet(!disableTelnet),
            label: 'Nonaktifkan layanan Telnet (Port 23) yang tidak terenkripsi pada Core Router',
          },
          {
            checked: enableSsh,
            toggle: () => setEnableSsh(!enableSsh),
            label: 'Aktifkan SSHv2 (Port 22) untuk manajemen remote terenkripsi',
          },
          {
            checked: blockAttackerIp,
            toggle: () => setBlockAttackerIp(!blockAttackerIp),
            label: 'Tambahkan aturan DENY IP penyerang 203.0.113.77/32 di Firewall ACL',
          },
          {
            checked: denyBeforeAllow,
            toggle: () => setDenyBeforeAllow(!denyBeforeAllow),
            label: 'Pindahkan aturan DENY spesifik ke prioritas atas sebelum aturan ALLOW umum',
          },
        ].map((item, idx) => (
          <label
            key={idx}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 hover:border-cyan-500/40"
          >
            <input
              type="checkbox"
              checked={item.checked}
              onChange={item.toggle}
              className="h-4 w-4 accent-cyan-400"
            />
            <span className="text-slate-200">{item.label}</span>
          </label>
        ))}
      </div>

      <button
        disabled={submitting}
        onClick={() =>
          onSubmit({ disableTelnet, enableSsh, blockAttackerIp, denyBeforeAllow })
        }
        className="rounded-xl bg-rose-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-rose-300 disabled:opacity-50"
      >
        {submitting ? 'Mengaudit Firewall...' : 'Terapkan Kebijakan Keamanan'}
      </button>
    </div>
  );
}
