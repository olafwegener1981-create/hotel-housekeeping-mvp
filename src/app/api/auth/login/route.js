import { NextResponse } from 'next/server';

const COOKIE_NAME = 'hk_access_session';

async function createSessionToken(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`hk-auth-v1:${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function POST(req) {
  try {
    const body = await req.json();
    const submittedPassword =
      typeof body?.password === 'string' ? body.password : '';
    const configuredPassword = process.env.APP_ACCESS_PASSWORD;

    if (!configuredPassword) {
      return NextResponse.json(
        { error: 'APP_ACCESS_PASSWORD fehlt auf dem Server.' },
        { status: 500 }
      );
    }

    if (!submittedPassword || submittedPassword !== configuredPassword) {
      return NextResponse.json(
        { error: 'Falsches Passwort.' },
        { status: 401 }
      );
    }

    const token = await createSessionToken(configuredPassword);
    const res = NextResponse.json({ ok: true });

    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: 'Ungültige Anfrage.' },
      { status: 400 }
    );
  }
}
