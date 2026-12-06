'use client';

import React, { useState } from 'react';
import { Network, Plus, Trash2 } from 'lucide-react';
import type { DeviceNodeType, TopologyLink, TopologyNode } from '@/lib/network/topologyValidator';

interface TopologyBuilderSimProps {
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitting: boolean;
}

const PALETTE: { type: DeviceNodeType; label: string }[] = [
  { type: 'pc', label: 'PC Client' },
  { type: 'switch', label: 'Switch VLAN' },
  { type: 'router', label: 'Core Router' },
  { type: 'server', label: 'Web/DNS Server' },
];

export function TopologyBuilderSim({ onSubmit, submitting }: TopologyBuilderSimProps) {
  const [nodes, setNodes] = useState<TopologyNode[]>([
    { id: 'n-pc1', type: 'pc', label: 'PC Siswa (VLAN 10)', x: 80, y: 120 },
    { id: 'n-sw1', type: 'switch', label: 'Switch NOC', x: 250, y: 120 },
  ]);
  const [links, setLinks] = useState<TopologyLink[]>([
    { id: 'l-1', sourceId: 'n-pc1', targetId: 'n-sw1', cable: 'utp', portMode: 'access' },
  ]);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [linkMode, setLinkMode] = useState<'access' | 'trunk'>('trunk');

  const addNode = (type: DeviceNodeType, label: string) => {
    const id = `n-${type}-${Date.now().toString().slice(-4)}`;
    const x = 100 + ((nodes.length * 130) % 520);
    const y = 80 + (nodes.length % 2) * 110;
    setNodes((prev) => [...prev, { id, type, label: `${label} #${prev.length + 1}`, x, y }]);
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
        <strong>Misi NOC Topology Builder:</strong> Tambahkan <strong>Router</strong> dan{' '}
        <strong>Server</strong>, lalu hubungkan{' '}
        <code>PC -&gt; Switch -&gt; Router (Mode Trunk 802.1Q) -&gt; Server</code>. Klik dua
        perangkat berurutan untuk menarik kabel.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {PALETTE.map((p) => (
            <button
              key={p.type}
              type="button"
              onClick={() => addNode(p.type, p.label)}
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400"
            >
              <Plus className="h-3.5 w-3.5 text-cyan-400" />
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Mode Kabel Berikutnya:</span>
          <select
            value={linkMode}
            onChange={(e) => setLinkMode(e.target.value as 'access' | 'trunk')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-amber-300"
          >
            <option value="access">Access Port</option>
            <option value="trunk">Trunk (IEEE 802.1Q)</option>
          </select>
        </div>
      </div>

      {/* Interactive SVG + Node Canvas */}
      <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <svg className="absolute inset-0 h-full w-full">
          {links.map((l) => {
            const s = nodes.find((n) => n.id === l.sourceId);
            const t = nodes.find((n) => n.id === l.targetId);
            if (!s || !t) return null;
            return (
              <g key={l.id}>
                <line
                  x1={s.x + 55}
                  y1={s.y + 24}
                  x2={t.x + 55}
                  y2={t.y + 24}
                  stroke={l.portMode === 'trunk' ? '#f59e0b' : '#22d3ee'}
                  strokeWidth={l.portMode === 'trunk' ? 3 : 2}
                  strokeDasharray={l.portMode === 'trunk' ? '6 3' : undefined}
                />
              </g>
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
              <span className="truncate w-full">{node.label}</span>
              <span className="text-[9px] uppercase text-slate-400">{node.type}</span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {links.map((l) => {
            const s = nodes.find((n) => n.id === l.sourceId);
            const t = nodes.find((n) => n.id === l.targetId);
            return (
              <span
                key={l.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300"
              >
                {s?.label} ↔ {t?.label} ({l.portMode})
                <button
                  type="button"
                  onClick={() => setLinks((prev) => prev.filter((item) => item.id !== l.id))}
                  className="text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>

        <button
          disabled={submitting}
          onClick={() => onSubmit({ nodes, links })}
          className="rounded-xl bg-violet-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-violet-300 disabled:opacity-50"
        >
          {submitting ? 'Menguji Topologi...' : 'Validasi Topologi & Uji Koneksi'}
        </button>
      </div>
    </div>
  );
}
