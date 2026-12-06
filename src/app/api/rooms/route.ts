import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth/session';
import { mutateLocalDb, readLocalDb } from '@/lib/db/localStore';

const CreateRoomSchema = z.object({
  title: z.string().min(3).max(80),
  mode: z.enum(['competition', 'team_mission', 'shared_challenge']),
  missionId: z.string().nullable().optional(),
  difficulty: z.enum(['easy', 'normal', 'hard']).default('normal'),
});

const JoinOrPingSchema = z.object({
  action: z.enum(['join', 'ping', 'update_score']),
  roomCode: z.string().min(3).max(12),
  scoreDelta: z.number().int().min(0).max(1000).optional(),
  status: z.enum(['online', 'playing', 'completed']).optional(),
});

export async function GET() {
  const db = readLocalDb();
  const rooms = db.gameRooms.map((room) => ({
    ...room,
    participants: db.roomParticipants.filter((p) => p.roomId === room.id),
  }));
  return NextResponse.json({ rooms });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = CreateRoomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Data room tidak valid' }, { status: 400 });
  }

  const created = mutateLocalDb((db) => {
    const classId = db.classes[0]?.id ?? '30000000-0000-0000-0000-000000000001';
    const roomCode = `ND${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const room = {
      id: `room-${Date.now()}`,
      classId,
      hostId: user.id,
      roomCode,
      title: parsed.data.title,
      mode: parsed.data.mode,
      missionId: parsed.data.missionId ?? 'M2-IP-CITY',
      difficulty: parsed.data.difficulty,
      status: 'active' as const,
      maxPlayers: 40,
      createdAt: new Date().toISOString(),
    };
    db.gameRooms.unshift(room);
    db.roomParticipants.push({
      roomId: room.id,
      studentId: user.id,
      studentName: user.fullName,
      avatarId: user.avatarId,
      status: 'online',
      score: 0,
      lastPingAt: new Date().toISOString(),
    });
    return room;
  });

  return NextResponse.json({ room: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = JoinOrPingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Payload room tidak valid' }, { status: 400 });
  }

  const res = mutateLocalDb((db) => {
    const room = db.gameRooms.find(
      (r) => r.roomCode.toUpperCase() === parsed.data.roomCode.toUpperCase()
    );
    if (!room) return null;

    let participant = db.roomParticipants.find(
      (p) => p.roomId === room.id && p.studentId === user.id
    );
    const now = new Date().toISOString();

    if (!participant) {
      participant = {
        roomId: room.id,
        studentId: user.id,
        studentName: user.fullName,
        avatarId: user.avatarId,
        status: parsed.data.status ?? 'online',
        score: parsed.data.scoreDelta ?? 0,
        lastPingAt: now,
      };
      db.roomParticipants.push(participant);
    } else {
      participant.lastPingAt = now;
      if (parsed.data.status) participant.status = parsed.data.status;
      if (parsed.data.scoreDelta) participant.score += parsed.data.scoreDelta;
    }

    return {
      room,
      participants: db.roomParticipants
        .filter((p) => p.roomId === room.id)
        .sort((a, b) => b.score - a.score),
    };
  });

  if (!res) {
    return NextResponse.json({ error: 'Room Code tidak ditemukan.' }, { status: 404 });
  }
  return NextResponse.json(res);
}
