import { NextResponse } from 'next/server';
import { readStore, updateWorkState } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const store = await readStore();
  return NextResponse.json(store);
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { room, state } = body;
    if (!room) {
      return NextResponse.json({ error: 'Room number is required' }, { status: 400 });
    }
    const updated = await updateWorkState({ room, state });
    return NextResponse.json({ ok: true, store: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update work state' }, { status: 500 });
  }
}