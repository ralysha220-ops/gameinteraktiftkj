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
    'Network Detective Diagnostic Shell v2.0 (Sandboxed)',
    "Ketik 'help' untuk melihat perintah (ipconfig, ping, traceroute, nslookup, netstat).",
    '',
  ]);
  const [rootCause, setRootCause] = useState('');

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
    setLines((prev) => [...prev, `detective@pc-01:~$ ${clean}`, ...(data.output ?? []), '']);
    setInput('');
  };

  const quickCmds = [
    'ipconfig',
    'ping 10.20.1.10',
    'nslookup portal.digitalcity.sch.id',
    'traceroute 10.20.1.10',
    'netstat',
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-400">Perintah Cepat:</span>
        {quickCmds.map((qc) => (
          <button
            key={qc}
            type="button"
            onClick={() => runCommand(qc)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-cyan-300 hover:border-cyan-400"
          >
            {qc}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs">
        <div className="mb-2 flex items-center gap-2 border-b border-slate-800 pb-2 text-slate-400">
          <Terminal className="h-4 w-4 text-emerald-400" />
          <span>Terminal Diagnostik Aman (Simulated — Zero OS Execution)</span>
        </div>

        <div className="h-60 overflow-y-auto whitespace-pre-wrap text-emerald-300">
          {lines.map((line, i) => (
            <div key={i} className={line.includes('ALERT') || line.includes('timed out') ? 'text-amber-300' : ''}>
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
          <span className="text-cyan-400">detective@pc-01:~$</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik perintah, misal: ping 10.20.1.10"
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

      <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 space-y-3">
        <label className="block text-xs font-bold text-amber-300">
          Kesimpulan Akar Gangguan Berdasarkan Bukti Terminal:
        </label>
        <select
          value={rootCause}
          onChange={(e) => setRootCause(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        >
          <option value="">-- Pilih Hasil Diagnosis --</option>
          <option value="cable_disconnected">Kabel UTP PC Client Terputus</option>
          <option value="dns_service_down">
            Konektivitas IP ke 10.20.1.10 Normal, Namun Layanan DNS (10.20.1.53:53) Mati
          </option>
          <option value="wrong_subnet_mask">Subnet Mask Client Salah</option>
          <option value="router_dead">Default Gateway Tidak Merespons</option>
        </select>

        <button
          disabled={submitting}
          onClick={() => onSubmit({ commandsExecuted, rootCause })}
          className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-50"
        >
          {submitting ? 'Memverifikasi Diagnosis...' : 'Kirim Laporan Investigasi CLI'}
        </button>
      </div>
    </div>
  );
}
