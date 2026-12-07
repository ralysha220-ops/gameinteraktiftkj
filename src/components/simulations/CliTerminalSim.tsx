'use client';

import React, { useState } from 'react';
import { Terminal } from 'lucide-react';

interface CliTerminalSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

export function CliTerminalSim({ onSubmit, submitting }: CliTerminalSimProps) {
  const [input, setInput] = useState('');
  const [commandsExecuted, setCommandsExecuted] = useState<string[]>([]);
  const [lines, setLines] = useState<string[]>([
    'Network Detective Forensic Shell v2.5 (Sandboxed)',
    'LAPORAN INSIDEN SERVER DISTRICT:',
    '  1. Portal portal.digitalcity.sch.id gagal dibuka dari PC-01.',
    '  2. PC-02 di Lab B mengaku tidak bisa mengakses jaringan sama sekali.',
    '  3. Jalur menuju server cadangan 10.20.2.20 mengalami timeout.',
    "Ketik 'help' untuk daftar perintah diagnostik.",
    '',
  ]);

  const [dnsFinding, setDnsFinding] = useState('');
  const [dhcpFinding, setDhcpFinding] = useState('');
  const [routeFinding, setRouteFinding] = useState('');

  const runCommand = async (cmdText: string) => {
    const clean = cmdText.trim();
    if (!clean) return;
    if (clean.toLowerCase() === 'clear') {
      setLines([]);
      setInput('');
      return;
    }

    setCommandsExecuted((prev) => [...prev, clean]);
    const res = await fetch('/api/cli', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: clean }),
    });
    const data = await res.json();
    setLines((prev) => [...prev, `detective@noc-shell:~$ ${clean}`, ...(data.output ?? []), '']);
    setInput('');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs">
        <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
          <span className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-emerald-400" />
            Terminal Forensik CLI (Tanpa Spoiler — Ketik Perintah Sendiri)
          </span>
          <span className="text-[11px] text-cyan-300">{commandsExecuted.length} perintah dijalankan</span>
        </div>

        <div className="h-64 overflow-y-auto whitespace-pre-wrap text-emerald-300">
          {lines.map((line, i) => (
            <div
              key={i}
              className={
                line.includes('CLOSED') ||
                line.includes('EXHAUSTED') ||
                line.includes('TTL') ||
                line.includes('timed')
                  ? 'text-amber-300'
                  : ''
              }
            >
              {line}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          className="mt-3 flex items-center gap-2 border-t border-slate-800 pt-3"
        >
          <span className="text-cyan-400">detective@noc-shell:~$</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik 'help', lalu uji ipconfig, ipconfig --pc2, ping, traceroute, nslookup, netstat"
            className="flex-1 bg-transparent text-white outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-bold text-white hover:bg-slate-700"
          >
            Jalankan
          </button>
        </form>
      </div>

      {/* 3 Forensic Findings Checkpoints */}
      <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-xs md:grid-cols-3">
        <div>
          <label className="mb-1 block font-bold text-amber-300">1. Temuan Portal (PC-01):</label>
          <select
            value={dnsFinding}
            onChange={(e) => setDnsFinding(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-white"
          >
            <option value="">-- Pilih Akar Masalah --</option>
            <option value="web_https_down">Port HTTPS 443 server mati</option>
            <option value="dns_port53_stopped">Koneksi IP aman, layanan DNS UDP/53 mati</option>
            <option value="gateway_unreachable">Default Gateway 10.20.1.1 mati</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block font-bold text-cyan-300">2. Temuan PC-02 Lab B:</label>
          <select
            value={dhcpFinding}
            onChange={(e) => setDhcpFinding(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-white"
          >
            <option value="">-- Pilih Akar Masalah --</option>
            <option value="dhcp_apipa_exhausted">Dapat APIPA 169.254.x.x akibat DHCP Pool habis</option>
            <option value="ip_conflict_static">IP statis bentrok dengan server</option>
            <option value="dns_suffix_wrong">DNS suffix salah</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block font-bold text-rose-300">3. Temuan Target 10.20.2.20:</label>
          <select
            value={routeFinding}
            onChange={(e) => setRouteFinding(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-white"
          >
            <option value="">-- Pilih Akar Masalah --</option>
            <option value="firewall_icmp_drop">ICMP diblokir oleh host tujuan</option>
            <option value="routing_loop_ttl">Terjadi Routing Loop (TTL Expired antar router)</option>
            <option value="cable_unplugged">Kabel UTP PC-01 terputus</option>
          </select>
        </div>
      </div>

      <button
        disabled={submitting || !dnsFinding || !dhcpFinding || !routeFinding}
        onClick={() => onSubmit({ commandsExecuted, dnsFinding, dhcpFinding, routeFinding })}
        className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-40"
      >
        {submitting ? 'Memverifikasi Bukti Forensik...' : 'Kirim Laporan 3 Insiden CLI'}
      </button>
    </div>
  );
}
