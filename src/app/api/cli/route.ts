import { NextResponse } from 'next/server';
import { z } from 'zod';
import { executeSimulatedCli } from '@/lib/network/cliSimulator';

const CliSchema = z.object({
  command: z.string().max(200),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = CliSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Perintah terlalu panjang atau tidak valid.' }, { status: 400 });
  }
  const result = executeSimulatedCli(parsed.data.command);
  return NextResponse.json(result);
}
