'use client';

import { useEffect, useState, useCallback } from 'react';

const BRAND = { ink: '#12262A', brass: '#B8975F', stone: '#F3F5F4' };
const SERIF = 'Cormorant Garamond, Georgia, "Times New Roman", serif';

const SLOTS = [
  { id: '08-11', label: '08–11' },
  { id: '11-14', label: '11–14' },
  { id: '14-17', label: '14–17' },
];

const STATUS = {
  perfect: {
    emoji: '🟢',
    title: 'Jetzt reinigen',
    hint: 'Gast ist außer Haus oder das Fenster passt sehr gut.',
    chip: 'bg-emerald-100 text-emerald-900',
    card: 'bg-white ring-2 ring-emerald-400',
  },
  ok: {
    emoji: '🟡',
    title: 'Bedingt möglich',
    hint: 'Gast ist da, aber kurz flexibel. Bitte anklopfen.',
    chip: 'bg-amber-100 text-amber-900',
    card: 'bg-white ring-1 ring-amber-300',
  },
  bad: {
    emoji: '🔴',
    title: 'Nicht stören / Belegt',
    hint: 'Gast möchte in diesem Fenster nicht gestört werden.',
    chip: 'bg-rose-100 text-rose-900',
    card: 'bg-rose-50 ring-1 ring-rose-200',
  },
  eco: {
    emoji: '🌿',
    title: 'Green Choice',
    hint: 'Keine Reinigung gewünscht. Wäsche nur auf Wunsch wechseln.',
    chip: 'bg-teal-100 text-teal-900',
    card: 'bg-teal-50 ring-1 ring-teal-200',
  },
  unknown: {
    emoji: '⚪',
    title: 'Keine Angabe',
    hint: 'Gast hat für dieses Zeitfenster noch nichts gewählt.',
    chip: 'bg-slate-100 text-slate-700',
    card: 'bg-white ring-1 ring-slate-200',
  },
};

const WORK = {
  open: { label: 'Offen', badge: 'bg-slate-100 text-slate-600' },
  cleaning: { label: 'In Reinigung', badge: 'bg-sky-100 text-sky-900' },
  done: { label: 'Erledigt', badge: 'bg-emerald-600 text-white' },
};

const FILTERS = [
  { id: 'all', label: 'Alle' },
  { id: 'urgent', label: 'Dringend / Bereit' },
  { id: 'done', label: 'Erledigt' },
  { id: 'eco', label: 'Green Choice' },
];

const getStatus = (room, slotId) => {
  if (room.eco) return 'eco';
  return room.slots?.[slotId] || 'unknown';
};

export default function HousekeepingDashboard({ hotelName = 'Grand Hotel' }) {
  const [rooms, setRooms] = useState([]);
  const [work, setWork] = useState({});
  const [floor, setFloor] = useState(2);
  const [slotId, setSlotId] = useState(SLOTS[0].id);
  const [filter, setFilter] = useState('all');
  const [today, setToday] = useState('');
  const [lastSync, setLastSync] = useState('');

  const fetchRooms = useCallback(async () => {
    try {
      const res = await fetch('/api/rooms', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setRooms(data.rooms || []);
      setWork(data.work || {});
      setLastSync(
        new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    } catch (e) {
      // Ignore transient polling error
    }
  }, []);

  useEffect(() => {
    const now = new Date();
    setToday(
      now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    );
    const h = now.getHours();
    setSlotId(h < 11 ? SLOTS[0].id : h < 14 ? SLOTS[1].id : SLOTS[2].id);

    fetchRooms();
    const timer = setInterval(fetchRooms, 2000);
    return () => clearInterval(timer);
  }, [fetchRooms]);

  const workOf = (room) => work[room.number] || 'open';

  const syncWork = async (roomNumber, nextState) => {
    setWork((prev) => {
      const copy = { ...prev };
      if (!nextState || nextState === 'open') delete copy[roomNumber];
      else copy[roomNumber] = nextState;
      return copy;
    });
    await fetch('/api/rooms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: roomNumber, state: nextState }),
    });
  };

  const advance = (room) => {
    const nextState = workOf(room) === 'open' ? 'cleaning' : 'done';
    syncWork(room.number, nextState);
  };

  const reset = (room) => syncWork(room.number, 'open');

  const matches = (room, f) => {
    const st = getStatus(room, slotId);
    if (f === 'urgent') return st === 'perfect' && workOf(room) !== 'done';
    if (f === 'done') return workOf(room) === 'done';
    if (f === 'eco') return room.eco;
    return true;
  };

  const floors = [...new Set(rooms.map((r) => r.floor))].sort();

  const stats = { perfect: 0, ok: 0, bad: 0, eco: 0, done: 0, unknown: 0 };
  rooms.forEach((room) => {
    if (workOf(room) === 'done') stats.done += 1;
    else stats[getStatus(room, slotId)] += 1;
  });
  const cleanable = Math.max(1, rooms.filter((r) => !r.eco).length);
  const progress = Math.round((stats.done / cleanable) * 100);

  const floorRooms = rooms.filter((r) => r.floor === floor);
  const visible = floorRooms.filter((r) => matches(r, filter));

  return (
    <main className="min-h-screen" style={{ backgroundColor: BRAND.stone }}>
      <header className="px-6 pb-8 pt-8 text-white md:px-10" style={{ backgroundColor: BRAND.ink }}>
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm" style={{ color: BRAND.brass }}>Housekeeping Live-Dashboard</p>
              <h1 className="mt-1 text-4xl font-medium md:text-5xl" style={{ fontFamily: SERIF }}>
                {hotelName}
              </h1>
            </div>
            <div className="text-right">
              <p className="text-sm text-white/70">{today}</p>
              {lastSync && (
                <p className="mt-1 text-xs text-emerald-300/80">
                  ● Live-Sync aktiv (Stand: {lastSync})
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 md:grid-cols-6">
            <Kpi value={rooms.length} label="Zimmer gesamt" />
            <Kpi value={stats.perfect} label="Bereit" dot="bg-emerald-400" />
            <Kpi value={stats.ok} label="Bedingt" dot="bg-amber-400" />
            <Kpi value={stats.bad} label="DND" dot="bg-rose-400" />
            <Kpi value={stats.eco} label="Green Choice" dot="bg-teal-300" />
            <Kpi value={stats.done} label="Erledigt" dot="bg-white" />
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs tabular-nums text-white/70">
              {stats.done} von {rooms.filter((r) => !r.eco).length} Zimmern erledigt
            </p>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-6 py-3 backdrop-blur md:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Etage"
            options={(floors.length ? floors : [1, 2, 3]).map((f) => ({ id: f, label: `Etage ${f}` }))}
            value={floor}
            onChange={setFloor}
          />
          <Segmented
            label="Zeitfenster"
            options={SLOTS}
            value={slotId}
            onChange={setSlotId}
          />
        </div>

        <div className="mx-auto mt-3 flex max-w-7xl gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            const count = floorRooms.filter((r) => matches(r, f.id)).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={active}
                className={`flex flex-none items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  active ? 'text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                style={active ? { backgroundColor: BRAND.ink } : undefined}
              >
                {f.label}
                <span className={`rounded-full px-2 text-xs tabular-nums ${active ? 'bg-white/20' : 'bg-white text-slate-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-8 md:px-10">
        <h2 className="mb-5 text-3xl font-medium text-slate-900" style={{ fontFamily: SERIF }}>
          Etage {floor}
        </h2>

        {visible.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-slate-200">
            <p className="text-slate-700">Keine Zimmer in diesem Filter.</p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-3 text-sm font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900"
            >
              Filter zurücksetzen
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {visible.map((room) => (
              <RoomCard
                key={room.number}
                room={room}
                slotId={slotId}
                workState={workOf(room)}
                onAdvance={() => advance(room)}
                onReset={() => reset(room)}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function RoomCard({ room, slotId, workState, onAdvance, onReset }) {
  const status = getStatus(room, slotId);
  const s = STATUS[status];
  const w = WORK[workState];
  const blocked = workState === 'open' && (status === 'bad' || status === 'eco');

  return (
    <article
      className={`flex flex-col rounded-3xl p-5 shadow-sm transition ${s.card} ${
        workState === 'done' ? 'opacity-70' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs text-slate-500">Zimmer</p>
          <h3 className="text-4xl font-semibold leading-none text-slate-900" style={{ fontFamily: SERIF }}>
            {room.number}
          </h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${w.badge}`}>{w.label}</span>
      </div>

      <div className="mt-4">
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${s.chip}`}>
          <span aria-hidden="true">{s.emoji}</span>
          {s.title}
        </span>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">{s.hint}</p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Gast-Präferenzen je Zeitfenster">
        {SLOTS.map((slot) => {
          const st = room.eco ? null : room.slots?.[slot.id];
          const current = slot.id === slotId;
          return (
            <div
              key={slot.id}
              className={`rounded-xl px-2 py-2 text-center ${
                current ? 'bg-white ring-2 ring-slate-800' : 'bg-white/70 ring-1 ring-slate-200'
              }`}
            >
              <p className="text-[11px] tabular-nums text-slate-500">{slot.label}</p>
              <p className="text-base leading-6">{st && STATUS[st] ? STATUS[st].emoji : '–'}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex-1 content-end">
        {room.eco ? (
          <p className="rounded-2xl bg-white/70 py-3 text-center text-sm text-teal-900">Keine Reinigung heute</p>
        ) : blocked ? (
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-2xl bg-slate-200 py-3 text-sm font-semibold text-slate-500"
          >
            Nicht stören
          </button>
        ) : workState === 'done' ? (
          <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-5 w-5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Erledigt
            </span>
            <button type="button" onClick={onReset} className="text-xs text-slate-500 underline underline-offset-4 hover:text-slate-800">
              Zurücksetzen
            </button>
          </div>
        ) : (
          <div>
            <button
              type="button"
              onClick={onAdvance}
              className="w-full rounded-2xl py-3 text-sm font-semibold text-white transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{ backgroundColor: workState === 'open' ? BRAND.ink : '#059669' }}
            >
              {workState === 'open' ? 'In Reinigung setzen' : 'Als erledigt markieren'}
            </button>
            {workState === 'cleaning' && (
              <button type="button" onClick={onReset} className="mt-2 w-full text-xs text-slate-500 underline underline-offset-4 hover:text-slate-800">
                Zurücksetzen
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function Kpi({ value, label, dot }) {
  return (
    <div className="rounded-2xl bg-white/10 px-4 py-3">
      <p className="text-3xl font-medium tabular-nums" style={{ fontFamily: SERIF }}>
        {value}
      </p>
      <p className="mt-1 flex items-center gap-2 text-xs text-white/70">
        {dot && <span className={`inline-block h-2 w-2 rounded-full ${dot}`} />}
        {label}
      </p>
    </div>
  );
}

function Segmented({ label, options, value, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-2xl bg-slate-100 p-1">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium tabular-nums transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
              active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
