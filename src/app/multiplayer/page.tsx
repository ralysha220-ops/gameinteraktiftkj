'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, PlusCircle, Radio, RefreshCw, Users } from 'lucide-react';
import { LoadingState, EmptyState } from '@/components/ui/StatePanel';
import type { GameRoom, RoomParticipant } from '@/types';

interface RoomWithParticipants extends GameRoom {
  participants: RoomParticipant[];
}

export default function MultiplayerPage() {
  const [rooms, setRooms] = useState<RoomWithParticipants[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinCode, setJoinCode] = useState('NOC404');
  const [newTitle, setNewTitle] = useState('');
  const [newMode, setNewMode] = useState<'competition' | 'team_mission' | 'shared_challenge'>('team_mission');
  const [activeRoom, setActiveRoom] = useState<RoomWithParticipants | null>(null);
  const [connectionState, setConnectionState] = useState<'connected' | 'reconnecting'>('connected');
  const [msg, setMsg] = useState<string | null>(null);

  const loadRooms = useCallback(async () => {
    try {
      const res = await fetch('/api/rooms');
      const data = await res.json();
      setRooms(data.rooms ?? []);
      setConnectionState('connected');
    } catch {
      setConnectionState('reconnecting');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  // Throttled presence sync every 8 seconds when inside an active room (prevents excessive events)
  useEffect(() => {
    if (!activeRoom) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/rooms', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'ping', roomCode: activeRoom.roomCode }),
        });
        if (res.ok) {
          const data = await res.json();
          setActiveRoom({ ...data.room, participants: data.participants });
          setConnectionState('connected');
        }
      } catch {
        setConnectionState('reconnecting');
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [activeRoom]);

  const handleJoin = async (code: string) => {
    setMsg(null);
    const res = await fetch('/api/rooms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'join', roomCode: code, status: 'playing' }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || 'Gagal bergabung (pastikan sudah login).');
      return;
    }
    setActiveRoom({ ...data.room, participants: data.participants });
    loadRooms();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle, mode: newMode, missionId: 'M2-IP-CITY' }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || 'Gagal membuat room (silakan login terlebih dahulu).');
      return;
    }
    setNewTitle('');
    await loadRooms();
    await handleJoin(data.room.roomCode);
  };

  if (loading) return <LoadingState message="Memuat Lobby Multiplayer Kota Digital..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Multiplayer Room & Tantangan Kelas</h1>
          <p className="text-sm text-slate-400">
            Berkompetisi atau bekerja sama dalam satu kelas menggunakan Room Code.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs">
          <Radio
            className={`h-3.5 w-3.5 ${
              connectionState === 'connected' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'
            }`}
          />
          <span className="text-slate-300">
            {connectionState === 'connected' ? 'Sinkronisasi Aktif' : 'Menghubungkan Ulang...'}
          </span>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200">
          {msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Join by Room Code */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-cyan-300">
            <Users className="h-4 w-4" /> Gabung dengan Room Code
          </h2>
          <div className="flex gap-2">
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Contoh: NOC404"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm uppercase text-white"
            />
            <button
              onClick={() => handleJoin(joinCode)}
              className="rounded-xl bg-cyan-400 px-5 py-2 text-xs font-black text-slate-950 hover:bg-cyan-300"
            >
              Gabung
            </button>
          </div>
        </div>

        {/* Create Room */}
        <form onSubmit={handleCreate} className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <PlusCircle className="h-4 w-4" /> Buat Room Multiplayer Baru
          </h2>
          <div className="grid gap-2 sm:grid-cols-3">
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Judul Sesi / Tantangan"
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
            />
            <select
              value={newMode}
              onChange={(e) => setNewMode(e.target.value as 'competition' | 'team_mission' | 'shared_challenge')}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              <option value="competition">Class Competition</option>
              <option value="team_mission">Team Mission</option>
              <option value="shared_challenge">Shared Challenge</option>
            </select>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            Buat & Masuk Room
          </button>
        </form>
      </div>

      {/* Active Room Presence & Live Leaderboard */}
      {activeRoom && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                ROOM {activeRoom.roomCode}
              </span>
              <h3 className="mt-1 text-lg font-extrabold text-white">{activeRoom.title}</h3>
              <p className="text-xs text-slate-300">Mode: {activeRoom.mode}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleJoin(activeRoom.roomCode)}
                className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Reconnect / Refresh
              </button>
              <Link
                href={`/simulate?mission=${activeRoom.missionId ?? 'M2-IP-CITY'}&mode=ip_config`}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-black text-slate-950"
              >
                <Play className="h-3.5 w-3.5" /> Mulai Tantangan
              </Link>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
            {activeRoom.participants.map((p, idx) => (
              <div
                key={p.studentId}
                className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-xs"
              >
                <div className="flex items-center justify-between font-bold text-white">
                  <span>
                    #{idx + 1} {p.studentName}
                  </span>
                  <span className="text-cyan-300">{p.score} pts</span>
                </div>
                <div className="mt-1 text-[11px] text-emerald-400 uppercase">{p.status}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Rooms List */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Daftar Room Aktif
        </h2>
        {rooms.length === 0 ? (
          <EmptyState title="Belum ada room" description="Buat room multiplayer baru untuk kelas Anda." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {rooms.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono font-bold text-cyan-300">
                      {r.roomCode}
                    </span>
                    <span className="text-slate-400 uppercase">{r.mode}</span>
                  </div>
                  <div className="mt-1 font-bold text-white">{r.title}</div>
                  <div className="text-xs text-slate-400">
                    {r.participants.length}/{r.maxPlayers} pemain online
                  </div>
                </div>
                <button
                  onClick={() => handleJoin(r.roomCode)}
                  className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950"
                >
                  Masuk
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
