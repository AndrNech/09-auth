import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { parseSetCookie } from 'cookie';
import { checkSession } from './lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

function isMatchingRoute(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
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
          const parsed = parseSetCookie(cookieStr);
          if (parsed.value) {
            cookieStore.set(parsed.name, parsed.value, parsed);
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
    return withCookies(NextResponse.redirect(new URL('/', request.url)));
  }

  return withCookies(NextResponse.next());
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
