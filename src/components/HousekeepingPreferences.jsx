'use client';

import { useEffect, useState } from 'react';

const BRAND = {
  ink: '#12262A',
  brass: '#B8975F',
  stone: '#F3F5F4',
};

const SERIF = 'Cormorant Garamond, Georgia, "Times New Roman", serif';

const SLOTS = [
  { id: '08-11', start: '08:00', end: '11:00' },
  { id: '11-14', start: '11:00', end: '14:00' },
  { id: '14-17', start: '14:00', end: '17:00' },
];

const RATINGS = [
  {
    id: 'perfect',
    emoji: '🟢',
    label: 'Perfekt',
    hint: 'Bin außer Haus / passt sehr gut',
    selected: 'border-emerald-600 bg-emerald-50 text-emerald-900',
  },
  {
    id: 'ok',
    emoji: '🟡',
    label: 'Noch OK',
    hint: 'Bin da, aber kurz flexibel',
    selected: 'border-amber-500 bg-amber-50 text-amber-900',
  },
  {
    id: 'bad',
    emoji: '🔴',
    label: 'Schlecht',
    hint: 'Bitte nicht stören / Zoom-Call / Schlafzeit',
    selected: 'border-rose-600 bg-rose-50 text-rose-900',
  },
];

const CheckIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const LeafIcon = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c2-4 5-7 9-9" />
  </svg>
);

export default function HousekeepingPreferences({
  hotelName = 'Grand Hotel',
  roomNumber = '204',
}) {
  const [ratings, setRatings] = useState({});
  const [skipCleaning, setSkipCleaning] = useState(false);
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('de-DE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })
    );

    fetch(`/api/preferences?room=${encodeURIComponent(roomNumber)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const roomData = data?.room;
        if (!roomData) return;

        if (typeof roomData.eco === 'boolean') {
          setSkipCleaning(roomData.eco);
        }
        if (roomData.slots && typeof roomData.slots === 'object') {
          setRatings(roomData.slots);
        }
      })
      .catch(() => {});
  }, [roomNumber]);

  const ratedCount = Object.keys(ratings).length;
  const canSubmit = skipCleaning || ratedCount > 0;

  const setRating = (slotId, ratingId) =>
    setRatings((prev) => ({ ...prev, [slotId]: ratingId }));

  const handleSubmit = async () => {
    if (!canSubmit || status === 'saving') return;
    setStatus('saving');
    setErrorMsg('');

    const payload = {
      hotel: hotelName,
      room: roomNumber,
      date: new Date().toISOString().slice(0, 10),
      skipCleaning,
      slots: skipCleaning ? {} : ratings,
    };

    try {
      const res = await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Fehler beim Speichern');
      setStatus('saved');
    } catch (err) {
      setErrorMsg('Verbindung zum Server fehlgeschlagen.');
      setStatus('idle');
    }
  };

  if (status === 'saved') {
    return (
      <main className="min-h-screen flex flex-col" style={{ backgroundColor: BRAND.stone }}>
        <Header hotelName={hotelName} roomNumber={roomNumber} today={today} />

        <section className="flex-1 px-5 -mt-6">
          <div className="mx-auto max-w-md rounded-3xl bg-white p-7 text-center shadow-lg ring-1 ring-slate-200">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckIcon />
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-slate-900" style={{ fontFamily: SERIF }}>
              Präferenzen gespeichert
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {skipCleaning
                ? 'Wir verzichten heute auf die Zimmerreinigung. Vielen Dank, dass Sie die Umwelt schonen.'
                : 'Unser Housekeeping-Team richtet sich nach Ihren Zeiten. Vielen Dank!'}
            </p>

            {!skipCleaning && (
              <ul className="mt-6 divide-y divide-slate-100 rounded-2xl bg-slate-50 text-left">
                {SLOTS.map((slot) => {
                  const rating = RATINGS.find((r) => r.id === ratings[slot.id]);
                  return (
                    <li key={slot.id} className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="tabular-nums text-slate-700">
                        {slot.start} – {slot.end}
                      </span>
                      <span className="text-slate-900">
                        {rating ? `${rating.emoji} ${rating.label}` : <span className="text-slate-400">Keine Angabe</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            <button
              type="button"
              onClick={() => setStatus('idle')}
              className="mt-6 text-sm font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900"
            >
              Angaben ändern
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col" style={{ backgroundColor: BRAND.stone }}>
      <Header hotelName={hotelName} roomNumber={roomNumber} today={today} />

      <section className="flex-1 px-5 -mt-6 pb-40">
        <div className="mx-auto max-w-md space-y-4">
          <div className="rounded-3xl bg-white p-5 shadow-lg ring-1 ring-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Wann passt die Zimmerreinigung?</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Geben Sie für heute an, wann wir Ihr Zimmer reinigen dürfen. Ein Tipp pro Zeitfenster genügt.
            </p>
          </div>

          <div
            className={`space-y-3 transition-opacity duration-300 ${skipCleaning ? 'pointer-events-none opacity-40' : ''}`}
            aria-disabled={skipCleaning}
          >
            {SLOTS.map((slot) => {
              const current = ratings[slot.id];
              const currentRating = RATINGS.find((r) => r.id === current);

              return (
                <div key={slot.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-baseline justify-between px-1">
                    <h3 className="text-xl font-semibold tabular-nums text-slate-900" style={{ fontFamily: SERIF }}>
                      {slot.start} – {slot.end}
                    </h3>
                    <span className="text-xs text-slate-400">Uhr</span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label={`Verfügbarkeit ${slot.start} bis ${slot.end}`}
                    className="mt-3 grid grid-cols-3 gap-2"
                  >
                    {RATINGS.map((rating) => {
                      const active = current === rating.id;
                      return (
                        <button
                          key={rating.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={skipCleaning}
                          onClick={() => setRating(slot.id, rating.id)}
                          className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 text-sm font-medium transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                            active
                              ? rating.selected
                              : 'border-transparent bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-xl leading-none">{rating.emoji}</span>
                          <span>{rating.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-3 min-h-[1.25rem] px-1 text-xs text-slate-500" aria-live="polite">
                    {currentRating ? currentRating.hint : 'Bitte wählen'}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div
              className={`flex h-11 w-11 flex-none items-center justify-center rounded-full transition-colors ${
                skipCleaning ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <LeafIcon />
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">Heute keine Reinigung nötig</p>
              <p className="text-xs text-slate-500">Umwelt schonen</p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={skipCleaning}
              aria-label="Heute keine Reinigung nötig – Umwelt schonen"
              onClick={() => setSkipCleaning((v) => !v)}
              className={`relative h-8 w-14 flex-none rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                skipCleaning ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                  skipCleaning ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      <div
        className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white/90 px-5 pt-3 backdrop-blur"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}
      >
        <div className="mx-auto max-w-md">
          {errorMsg && <p className="mb-2 text-center text-xs text-rose-600">{errorMsg}</p>}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || status === 'saving'}
            className="w-full rounded-2xl py-4 text-base font-semibold text-white shadow-md transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{ backgroundColor: BRAND.ink }}
          >
            {status === 'saving' ? 'Wird gespeichert …' : 'Präferenzen speichern'}
          </button>
          {!canSubmit && (
            <p className="mt-2 text-center text-xs text-slate-500">
              Wählen Sie mindestens ein Zeitfenster oder „Keine Reinigung“.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

function Header({ hotelName, roomNumber, today }) {
  return (
    <header
      className="px-6 pb-14 text-center text-white"
      style={{
        backgroundColor: BRAND.ink,
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 40px)',
      }}
    >
      <p className="text-sm tracking-wide" style={{ color: BRAND.brass }}>
        Welcome to
      </p>
      <h1 className="mt-1 text-4xl font-medium" style={{ fontFamily: SERIF }}>
        {hotelName}
      </h1>
      <div className="mx-auto mt-4 h-px w-10" style={{ backgroundColor: BRAND.brass }} />
      <p className="mt-4 text-sm text-white/80">
        Room {roomNumber}
        {today && <span className="text-white/50"> · {today}</span>}
      </p>
    </header>
  );
}