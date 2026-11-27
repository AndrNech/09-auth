import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { checkSession } from './lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];


function isMatchingRoute(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function parseCookieString(cookieStr: string) {
  const parts = cookieStr.split(';').map((part) => part.trim());
  const [namePart, ...attrParts] = parts;
  const eqIndex = namePart.indexOf('=');
  if (eqIndex <= 0) return null;

  const name = namePart.slice(0, eqIndex);
  const value = namePart.slice(eqIndex + 1);

  const options: {
    path?: string;
    domain?: string;
    maxAge?: number;
    expires?: Date;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: 'strict' | 'lax' | 'none';
  } = {};

  for (const attr of attrParts) {
    const [rawKey, ...rawVal] = attr.split('=');
    const key = rawKey.toLowerCase();
    const val = rawVal.join('=');

    if (key === 'path') options.path = val;
    else if (key === 'domain') options.domain = val;
    else if (key === 'max-age') {
      const parsedAge = Number(val);
      if (!Number.isNaN(parsedAge)) options.maxAge = parsedAge;
    } else if (key === 'expires') {
      const parsedDate = new Date(val);
      if (!Number.isNaN(parsedDate.getTime())) options.expires = parsedDate;
    } else if (key === 'httponly') options.httpOnly = true;
    else if (key === 'secure') options.secure = true;
    else if (key === 'samesite') {
      const normalized = val.toLowerCase();
      if (
        normalized === 'strict' ||
        normalized === 'lax' ||
        normalized === 'none'
      ) {
        options.sameSite = normalized;
      }
    }
  }

  return { name, value, options };
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPrivateRoute = isMatchingRoute(pathname, privateRoutes);
  const isPublicRoute = isMatchingRoute(pathname, publicRoutes);

  if (!isPrivateRoute && !isPublicRoute) {
    return NextResponse.next();
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;
  const refreshToken = cookieStore.get('refreshToken')?.value;

  let isAuthenticated = Boolean(accessToken);
  const forwardedSetCookies: string[] = [];

  if (!accessToken && refreshToken) {
    try {
      const sessionRes = await checkSession();
      const rawSetCookie = sessionRes.headers['set-cookie'];

      if (rawSetCookie) {
        const cookieList = Array.isArray(rawSetCookie)
          ? rawSetCookie
          : [rawSetCookie];

        for (const cookieStr of cookieList) {
          const parsed = parseCookieString(cookieStr);
          if (parsed && parsed.value) {
            cookieStore.set(parsed.name, parsed.value, parsed.options);
            forwardedSetCookies.push(cookieStr);
          }
        }
      }

      isAuthenticated = Boolean(sessionRes.data ?? forwardedSetCookies.length);
    } catch {
      isAuthenticated = false;
    }
  }

  const withCookies = (response: NextResponse) => {
    for (const cookieStr of forwardedSetCookies) {
      response.headers.append('set-cookie', cookieStr);
    }
    return response;
  };

  if (isPrivateRoute && !isAuthenticated) {
    return withCookies(NextResponse.redirect(new URL('/sign-in', request.url)));
  }

  if (isPublicRoute && isAuthenticated) {
    return withCookies(NextResponse.redirect(new URL('/profile', request.url)));
  }

  return withCookies(NextResponse.next());
}

export const config = {
  matcher: ['/profile/:path*', '/notes/filter/:path*', '/sign-in', '/sign-up'],
};
