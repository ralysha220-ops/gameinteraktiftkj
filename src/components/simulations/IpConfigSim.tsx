'use client';

import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import { calculateSubnet } from '@/lib/network/ipv4';

interface IpConfigSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

export function IpConfigSim({ onSubmit, submitting }: IpConfigSimProps) {
  const [ipAddress, setIpAddress] = useState('192.168.10.66');
  const [subnetMask, setSubnetMask] = useState('255.255.255.192');
  const [defaultGateway, setDefaultGateway] = useState('192.168.10.65');
  const [dnsServer, setDnsServer] = useState('192.168.10.10');
  const [calcCidr, setCalcCidr] = useState(26);

  const preview = calculateSubnet(ipAddress, calcCidr);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-emerald-200">
          <strong>Misi Subnetting Balai Kota:</strong> Konfigurasikan PC Admin pada blok{' '}
          <code className="font-mono text-amber-300">192.168.10.64/26</code>. Gateway berada di{' '}
          <code className="font-mono">192.168.10.65</code> dan DNS lokal di{' '}
          <code className="font-mono">192.168.10.10</code>.
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">IPv4 Address</label>
            <input
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              placeholder="Contoh: 192.168.10.70"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Subnet Mask</label>
            <input
              value={subnetMask}
              onChange={(e) => setSubnetMask(e.target.value)}
              placeholder="Contoh: 255.255.255.192"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Default Gateway</label>
            <input
              value={defaultGateway}
              onChange={(e) => setDefaultGateway(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">DNS Server</label>
            <input
              value={dnsServer}
              onChange={(e) => setDnsServer(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <button
          disabled={submitting}
          onClick={() => onSubmit({ ipAddress, subnetMask, defaultGateway, dnsServer })}
          className="rounded-xl bg-emerald-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
        >
          {submitting ? 'Memvalidasi IPv4...' : 'Terapkan Konfigurasi IP'}
        </button>
      </div>

      {/* Interactive Subnetting Lab Assistant */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Calculator className="h-4 w-4" /> Alat Bantu Analisis Subnet
          </h3>
          <select
            value={calcCidr}
            onChange={(e) => setCalcCidr(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-xs text-cyan-300"
          >
            {[24, 25, 26, 27, 28, 29, 30].map((c) => (
              <option key={c} value={c}>
                /{c}
              </option>
            ))}
          </select>
        </div>

        {preview ? (
          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Subnet Mask</div>
              <div className="font-bold text-white">{preview.mask}</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Usable Hosts</div>
              <div className="font-bold text-cyan-300">{preview.usableHosts} host</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Network ID</div>
              <div className="font-bold text-emerald-300">{preview.networkId}</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Broadcast</div>
              <div className="font-bold text-rose-300">{preview.broadcastAddress}</div>
            </div>
            <div className="col-span-2 rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Rentang Host Valid</div>
              <div className="font-bold text-amber-300">
                {preview.firstHost} — {preview.lastHost}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400">Masukkan IPv4 valid di kiri untuk melihat analisis.</p>
        )}
      </div>
    </div>
  );
}
