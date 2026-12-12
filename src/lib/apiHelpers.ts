import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from './db';
import { ACCESS_COOKIE_NAME, verifyAccessToken, type AuthTokenPayload } from './auth';
import { hasPermission, type Permission, type UserRole } from './rbac';
import { verifySameOrigin } from './csrf';
import { User } from '@/models/User';

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      success: false,
      error: message,
      ...(details ? { details } : {}),
    },
    { status }
  );
}

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export interface AuthenticatedContext {
  user: AuthTokenPayload;
}

export async function requireAuth(
  request: NextRequest,
  requiredPermission?: Permission
): Promise<{ ctx?: AuthenticatedContext; error?: NextResponse }> {
  if (!verifySameOrigin(request)) {
    return { error: jsonError('CSRF validation failed: invalid origin', 403) };
  }

  const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  if (!token) {
    return { error: jsonError('Authentication required', 401) };
  }

  const payload = await verifyAccessToken(token);
  if (!payload) {
    return { error: jsonError('Invalid or expired session', 401) };
  }

  await connectDB();
  const dbUser = await User.findById(payload.sub).select('isActive role sessions');
  if (!dbUser || !dbUser.isActive) {
    return { error: jsonError('Account is inactive or not found', 401) };
  }

  // Verify sessionId is still active (supports remote session revocation)
  const sessionActive = dbUser.sessions.some(
    (s) => s.sessionId === payload.sessionId && new Date(s.expiresAt) > new Date()
  );
  if (!sessionActive) {
    return { error: jsonError('Session has been revoked or expired', 401) };
  }

  const liveRole = dbUser.role as UserRole;
  if (requiredPermission && !hasPermission(liveRole, requiredPermission)) {
    return { error: jsonError('Forbidden: insufficient permissions', 403) };
  }

  return {
    ctx: {
      user: {
        ...payload,
        role: liveRole,
      },
    },
  };
}
