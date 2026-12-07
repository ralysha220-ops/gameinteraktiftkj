'use client';

import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import { calculateSubnet } from '@/lib/network/ipv4';

interface IpConfigSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

export function IpConfigSim({ onSubmit, submitting }: IpConfigSimProps) {
  // Pre-filled with BROKEN configuration that students must diagnose & fix!
  const [ipAddress, setIpAddress] = useState('192.168.10.64');
  const [subnetMask, setSubnetMask] = useState('255.255.255.0');
  const [defaultGateway, setDefaultGateway] = useState('192.168.10.1');
  const [dnsServer, setDnsServer] = useState('0.0.0.0');

  // VLSM Division Task
  const [vlsmLabA, setVlsmLabA] = useState('');
  const [vlsmGuru, setVlsmGuru] = useState('');
  const [vlsmServer, setVlsmServer] = useState('');

  // Quick helper calculator (user manually picks IP & prefix to test)
  const [calcIp, setCalcIp] = useState('192.168.10.64');
  const [calcCidr, setCalcCidr] = useState(24);
  const preview = calculateSubnet(calcIp, calcCidr);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-emerald-200">
          <strong>Misi 2A — Perbaiki Konfigurasi PC Admin:</strong> Konfigurasi saat ini rusak!
          Alokasi subnet ruang ini adalah{' '}
          <code className="font-mono text-amber-300">192.168.10.64/26</code>. Gateway memakai{' '}
          <strong>IP host pertama valid</strong> pada subnet tersebut, dan DNS Server kota berada di{' '}
          <code className="font-mono">192.168.10.10</code>.
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">IPv4 Address Host</label>
            <input
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Subnet Mask</label>
            <input
              value={subnetMask}
              onChange={(e) => setSubnetMask(e.target.value)}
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

        {/* Misi 2B: VLSM Room Division */}
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/15 p-4 space-y-2.5 text-xs">
          <div className="font-bold text-amber-300">
            Misi 2B — Pembagian VLSM 3 Ruangan (Prefix Paling Hemat IP):
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">Lab A (50 host)</label>
              <select
                value={vlsmLabA}
                onChange={(e) => setVlsmLabA(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
              >
                <option value="">-- CIDR --</option>
                <option value="/25">/25</option>
                <option value="/26">/26</option>
                <option value="/27">/27</option>
                <option value="/28">/28</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">Ruang Guru (25 host)</label>
              <select
                value={vlsmGuru}
                onChange={(e) => setVlsmGuru(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
              >
                <option value="">-- CIDR --</option>
                <option value="/25">/25</option>
                <option value="/26">/26</option>
                <option value="/27">/27</option>
                <option value="/28">/28</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">Ruang Server (10 host)</label>
              <select
                value={vlsmServer}
                onChange={(e) => setVlsmServer(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
              >
                <option value="">-- CIDR --</option>
                <option value="/26">/26</option>
                <option value="/27">/27</option>
                <option value="/28">/28</option>
                <option value="/29">/29</option>
              </select>
            </div>
          </div>
        </div>

        <button
          disabled={submitting || !vlsmLabA || !vlsmGuru || !vlsmServer}
          onClick={() =>
            onSubmit({
              ipAddress,
              subnetMask,
              defaultGateway,
              dnsServer,
              vlsm: { labA: vlsmLabA, guru: vlsmGuru, server: vlsmServer },
            })
          }
          className="rounded-xl bg-emerald-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-300 disabled:opacity-40"
        >
          {submitting ? 'Memvalidasi IPv4 & VLSM...' : 'Terapkan Konfigurasi & VLSM'}
        </button>
      </div>

      {/* Sandbox Subnet Calculator */}
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/85 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Calculator className="h-4 w-4" /> Kalkulator Simulasi Subnet
          </h3>
          <div className="flex gap-1.5">
            <input
              value={calcIp}
              onChange={(e) => setCalcIp(e.target.value)}
              className="w-32 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-xs text-white"
            />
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
          <p className="text-xs text-slate-400">Masukkan IPv4 valid untuk melihat analisis.</p>
        )}
      </div>
    </div>
  );
}
