import { NextRequest } from 'next/server';
import { env } from './env';

/**
 * Validates Origin / Referer on state-changing requests to mitigate CSRF.
 * Because auth cookies use SameSite=Lax + HttpOnly, verifying same-origin
 * on POST/PUT/PATCH/DELETE provides defense-in-depth.
 */
export function verifySameOrigin(request: NextRequest): boolean {
  const method = request.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return true;
  }

  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const host = request.headers.get('host');

  if (!origin && !referer) {
    // Allow non-browser server-to-server or curl in dev if no Origin/Referer,
    // or strictly check in production when cookies are present.
    return env.NODE_ENV !== 'production' || !request.cookies.get('av_access_token');
  }

  const allowedOrigins = new Set<string>([
    env.SITE_URL,
    `http://${host}`,
    `https://${host}`,
  ]);

  if (origin) {
    return allowedOrigins.has(origin);
  }

  if (referer) {
    try {
      const refUrl = new URL(referer);
      return allowedOrigins.has(refUrl.origin);
    } catch {
      return false;
    }
  }

  return false;
}
