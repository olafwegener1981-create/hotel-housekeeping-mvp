'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function HomePage() {
  const [room, setRoom] = useState('204');

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F3F5F4] p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg ring-1 ring-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B8975F]">
          Grand Hotel · Test-Setup
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#12262A]">
          Housekeeping MVP
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Wähle die Ansicht für dein jeweiliges Testgerät:
        </p>

        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <label htmlFor="room-input" className="block text-xs font-semibold text-slate-700">
              1. Gast-Ansicht (für das Handy)
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="room-input"
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Zimmernummer (z. B. 204)"
                className="w-28 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
              />
              <Link
                href={`/guest?room=${encodeURIComponent(room || '204')}`}
                className="flex-1 rounded-xl bg-[#12262A] px-4 py-2 text-center text-sm font-semibold text-white hover:opacity-95"
              >
                Gast-Screen öffnen →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-700">
              2. Zimmerservice-Dashboard (für den Laptop)
            </p>
            <Link
              href="/staff"
              className="mt-2 block w-full rounded-xl bg-emerald-700 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Staff-Dashboard öffnen →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
