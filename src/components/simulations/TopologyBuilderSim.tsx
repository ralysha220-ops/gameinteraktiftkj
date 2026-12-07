'use client';

import React, { useState } from 'react';
import { Network, Plus, Trash2 } from 'lucide-react';
import type { DeviceNodeType, TopologyLink, TopologyNode } from '@/lib/network/topologyValidator';

interface TopologyBuilderSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

const PALETTE: { type: DeviceNodeType; label: string; vlan?: number }[] = [
  { type: 'pc', label: 'PC Siswa (VLAN 10)', vlan: 10 },
  { type: 'pc', label: 'PC Guru (VLAN 20)', vlan: 20 },
  { type: 'switch', label: 'Switch Manageable' },
  { type: 'router', label: 'Core Router' },
  { type: 'server', label: 'Server Akademik' },
  { type: 'isp', label: 'Gateway ISP' },
];

export function TopologyBuilderSim({ onSubmit, submitting }: TopologyBuilderSimProps) {
  // Start with an empty/minimal canvas so students engineer the entire NOC topology themselves!
  const [nodes, setNodes] = useState<TopologyNode[]>([
    { id: 'n-pc10', type: 'pc', label: 'PC Siswa (VLAN 10)', x: 50, y: 55, vlan: 10 },
  ]);
  const [links, setLinks] = useState<TopologyLink[]>([]);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [linkMode, setLinkMode] = useState<'access' | 'trunk'>('access');
  const [staticRouteNextHop, setStaticRouteNextHop] = useState('');

  const addNode = (type: DeviceNodeType, label: string, vlan?: number) => {
    const id = `n-${type}-${Date.now().toString().slice(-4)}`;
    const x = 60 + ((nodes.length * 115) % 560);
    const y = 45 + (nodes.length % 3) * 82;
    setNodes((prev) => [...prev, { id, type, label, x, y, vlan }]);
  };

  const handleNodeClick = (nodeId: string) => {
    if (!selectedSource) {
      setSelectedSource(nodeId);
      return;
    }
    if (selectedSource === nodeId) {
      setSelectedSource(null);
      return;
    }
    const exists = links.some(
      (l) =>
        (l.sourceId === selectedSource && l.targetId === nodeId) ||
        (l.sourceId === nodeId && l.targetId === selectedSource)
    );
    if (!exists) {
      setLinks((prev) => [
        ...prev,
        {
          id: `l-${Date.now()}`,
          sourceId: selectedSource,
          targetId: nodeId,
          cable: 'utp',
          portMode: linkMode,
        },
      ]);
    }
    setSelectedSource(null);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-3 text-xs text-violet-200">
        <strong>Tantangan Arsitektur NOC:</strong> Bangun jaringan Dual-VLAN dari awal:
        <ul className="mt-1 list-disc pl-5 text-[11px] text-violet-100">
          <li>Tambahkan <strong>PC Guru (VLAN 20)</strong>, <strong>Switch Manageable</strong>, <strong>Core Router</strong>, <strong>Server</strong>, dan <strong>Gateway ISP</strong>.</li>
          <li>Hubungkan kedua PC ke Switch dengan mode <strong>Access</strong>.</li>
          <li>Hubungkan Switch ke Core Router dengan mode <strong>Trunk (IEEE 802.1Q)</strong>, lalu hubungkan Core Router ke Server &amp; ISP.</li>
          <li>Isi Static Route Next-Hop ke segmen Server/ISP (<code className="text-amber-300">10.20.254.2</code>).</li>
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {PALETTE.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => addNode(p.type, p.label, p.vlan)}
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400"
            >
              <Plus className="h-3.5 w-3.5 text-cyan-400" />
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Port Mode Kabel:</span>
          <select
            value={linkMode}
            onChange={(e) => setLinkMode(e.target.value as 'access' | 'trunk')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-amber-300"
          >
            <option value="access">Access Port (PC / Server)</option>
            <option value="trunk">Trunk IEEE 802.1Q (Switch ↔ Router)</option>
          </select>
        </div>
      </div>

      <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <svg className="absolute inset-0 h-full w-full">
          {links.map((l) => {
            const s = nodes.find((n) => n.id === l.sourceId);
            const t = nodes.find((n) => n.id === l.targetId);
            if (!s || !t) return null;
            return (
              <line
                key={l.id}
                x1={s.x + 56}
                y1={s.y + 24}
                x2={t.x + 56}
                y2={t.y + 24}
                stroke={l.portMode === 'trunk' ? '#f59e0b' : '#22d3ee'}
                strokeWidth={l.portMode === 'trunk' ? 3 : 2}
                strokeDasharray={l.portMode === 'trunk' ? '6 3' : undefined}
              />
            );
          })}
        </svg>

        {nodes.map((node) => {
          const isSelected = selectedSource === node.id;
          return (
            <div
              key={node.id}
              onClick={() => handleNodeClick(node.id)}
              style={{ left: node.x, top: node.y }}
              className={`absolute flex w-28 cursor-pointer flex-col items-center rounded-xl border p-2 text-center text-[11px] font-bold transition ${
                isSelected
                  ? 'border-amber-400 bg-amber-500/20 text-white ring-2 ring-amber-400'
                  : 'border-slate-700 bg-slate-900/95 text-slate-200 hover:border-cyan-400'
              }`}
            >
              <Network className="mb-1 h-4 w-4 text-cyan-300" />
              <span className="w-full truncate">{node.label}</span>
              <span className="text-[9px] uppercase text-slate-400">
                {node.type} {node.vlan ? `· V${node.vlan}` : ''}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-bold text-amber-300">
            Static Route (`ip route 10.20.20.0 255.255.255.0 &lt;next-hop&gt;`):
          </label>
          <input
            value={staticRouteNextHop}
            onChange={(e) => setStaticRouteNextHop(e.target.value)}
            placeholder="Masukkan IP Next-Hop Router NOC"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {links.map((l) => {
            const s = nodes.find((n) => n.id === l.sourceId);
            const t = nodes.find((n) => n.id === l.targetId);
            return (
              <span
                key={l.id}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[10px] text-slate-300"
              >
                {s?.label.split(' ')[0]}↔{t?.label.split(' ')[0]} ({l.portMode})
                <button
                  type="button"
                  onClick={() => setLinks((prev) => prev.filter((item) => item.id !== l.id))}
                  className="text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      </div>

      <button
        disabled={submitting}
        onClick={() => onSubmit({ nodes, links, staticRouteNextHop })}
        className="rounded-xl bg-violet-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-violet-300 disabled:opacity-50"
      >
        {submitting ? 'Menguji Dual-VLAN & Routing...' : 'Validasi Topologi & Static Route'}
      </button>
    </div>
  );
}
