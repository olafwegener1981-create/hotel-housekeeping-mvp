import { NextResponse } from 'next/server';

const COOKIE_NAME = 'hk_access_session';

async function createExpectedToken(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`hk-auth-v1:${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqualHex(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function middleware(req) {
  const { pathname, search } = req.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/auth/') ||
    pathname === '/login' ||
    pathname === '/favicon.ico' ||
    pathname === '/manifest.json' ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    /\.(png|jpg|jpeg|webp|svg|ico|css|js|json)$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  const configuredPassword = process.env.APP_ACCESS_PASSWORD;
  if (!configuredPassword) {
    return NextResponse.json(
      { error: 'APP_ACCESS_PASSWORD ist nicht konfiguriert.' },
      { status: 500 }
    );
  }

  const cookieValue = req.cookies.get(COOKIE_NAME)?.value ?? '';
  const expectedToken = await createExpectedToken(configuredPassword);

  if (cookieValue && timingSafeEqualHex(cookieValue, expectedToken)) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = '/login';
  loginUrl.search = '';
  const target = `${pathname}${search}`;
  if (target && target !== '/') {
    loginUrl.searchParams.set('next', target);
  }
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
