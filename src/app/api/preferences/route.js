import { NextResponse } from 'next/server';
import { readStore, updateRoomPreferences } from '@/lib/store';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const roomParam = searchParams.get('room');
    const store = await readStore();

    if (!roomParam) {
      return NextResponse.json({ ok: true, store });
    }

    const roomNum = String(roomParam).trim();
    const room = store.rooms.find((r) => String(r.number) === roomNum) || null;
    return NextResponse.json({ ok: true, room });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load preferences' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { room, skipCleaning, slots } = body;

    if (!room) {
      return NextResponse.json({ error: 'Room number is required' }, { status: 400 });
    }

    const updated = await updateRoomPreferences({ room, skipCleaning, slots });
    return NextResponse.json({ ok: true, store: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 500 });
  }
}