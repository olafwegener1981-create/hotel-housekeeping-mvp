'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Anmeldung fehlgeschlagen.');
        setLoading(false);
        return;
      }

      const nextPath = searchParams.get('next');
      const safeNext =
        nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')
          ? nextPath
          : '/';

      router.replace(safeNext);
      router.refresh();
    } catch {
      setError('Netzwerkfehler beim Anmelden.');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-100 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm border border-neutral-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Geschützter Bereich
        </p>
        <h1 className="mt-1 text-xl font-bold text-neutral-900">
          Housekeeping MVP
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Bitte Zugangs-Passwort eingeben, um fortzufahren.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="access-password"
              className="block text-sm font-medium text-neutral-700"
            >
              Passwort
            </label>
            <input
              id="access-password"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Passwort eingeben"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
          >
            {loading ? 'Prüfe…' : 'Entsperren'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-neutral-100 p-4 text-sm text-neutral-600">
          Lade…
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
