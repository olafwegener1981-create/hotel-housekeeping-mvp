import { NextResponse } from 'next/server';
import { updateRoomPreferences } from '@/lib/store';

export async function POST(request) {
  try {
    const body = await request.json();
    const { room, skipCleaning, slots } = body;

    if (!room) {
      return NextResponse.json({ error: 'Room number is required' }, { status: 400 });
    }

    const updated = updateRoomPreferences({ room, skipCleaning, slots });
    return NextResponse.json({ ok: true, store: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 500 });
  }
}
