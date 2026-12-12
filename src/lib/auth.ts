import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { cookies } from 'next/headers';
import { env } from './env';
import type { UserRole } from './rbac';

export const ACCESS_COOKIE_NAME = 'av_access_token';
export const REFRESH_COOKIE_NAME = 'av_refresh_token';

export interface AuthTokenPayload extends JWTPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  sessionId: string;
}

function getAccessSecret() {
  return new TextEncoder().encode(env.JWT_SECRET);
}

function getRefreshSecret() {
  return new TextEncoder().encode(env.JWT_REFRESH_SECRET);
}

export async function signAccessToken(payload: Omit<AuthTokenPayload, 'iat' | 'exp'>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(getAccessSecret());
}

export async function signRefreshToken(payload: { sub: string; sessionId: string }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getRefreshSecret());
}

export async function verifyAccessToken(token: string): Promise<AuthTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAccessSecret());
    if (!payload.sub || !payload.role) return null;
    return payload as AuthTokenPayload;
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(
  token: string
): Promise<{ sub: string; sessionId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getRefreshSecret());
    if (!payload.sub || !payload.sessionId) return null;
    return { sub: String(payload.sub), sessionId: String(payload.sessionId) };
  } catch {
    return null;
  }
}

export function getCookieOptions(maxAgeSeconds: number) {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export async function getSessionUser(): Promise<AuthTokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAccessToken(token);
}
