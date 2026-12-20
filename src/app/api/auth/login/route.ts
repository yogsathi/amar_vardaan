import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { authenticator } from 'otplib';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { verifyPassword } from '@/lib/password';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  getCookieOptions,
  signAccessToken,
  signRefreshToken,
} from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { loginSchema } from '@/lib/validations';
import { logActivity } from '@/lib/audit';
import { jsonError } from '@/lib/apiHelpers';
import type { UserRole } from '@/lib/rbac';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError('Too many login attempts. Please try again later.', 429);
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Invalid credentials format', 400, parsed.error.flatten());
    }

    const { email, password, totpCode } = parsed.data;
    const portal = body?.portal === 'public' || body?.portal === 'admin' ? body.portal : undefined;
    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+passwordHash +twoFactorSecret'
    );

    if (!user) {
      await logActivity({
        userEmail: email,
        action: 'LOGIN_FAILED',
        resource: 'auth',
        details: 'Unknown email attempted login',
        headers: request.headers,
        severity: 'security',
      });
      return jsonError('Invalid email or password', 401);
    }

    if (portal === 'public' && (user.role === 'super_admin' || user.role === 'admin')) {
      return jsonError('Admin accounts cannot sign in from the public website.', 403);
    }

    if (portal === 'admin' && user.role !== 'super_admin' && user.role !== 'admin') {
      return jsonError('Authorized Admin access only. Please use the member login.', 403);
    }

    if (!user.isActive) {
      await logActivity({
        userId: String(user._id),
        userEmail: user.email,
        action: 'LOGIN_BLOCKED_INACTIVE',
        resource: 'auth',
        details:
          user.approvalStatus === 'pending'
            ? 'Pending approval account attempted login'
            : 'Inactive account attempted login',
        headers: request.headers,
        severity: 'security',
      });
      return jsonError(
        user.approvalStatus === 'pending'
          ? 'Your account is pending Admin approval. Please wait for activation.'
          : 'Account is disabled. Contact Admin.',
        403
      );
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      const minutesLeft = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
      return jsonError(
        `Account temporarily locked due to multiple failed attempts. Try again in ${minutesLeft} minute(s).`,
        423
      );
    }

    const validPassword = await verifyPassword(password, user.passwordHash);
    if (!validPassword) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      }
      await user.save();

      await logActivity({
        userId: String(user._id),
        userEmail: user.email,
        action: 'LOGIN_FAILED',
        resource: 'auth',
        details: `Invalid password (attempt ${user.failedLoginAttempts})`,
        headers: request.headers,
        severity: 'security',
      });
      return jsonError('Invalid email or password', 401);
    }

    if (user.twoFactorEnabled) {
      if (!totpCode) {
        return NextResponse.json(
          { success: false, requires2FA: true, error: 'Two-factor authentication code required' },
          { status: 200 }
        );
      }
      const isValidTotp = user.twoFactorSecret
        ? authenticator.check(totpCode.trim(), user.twoFactorSecret)
        : false;
      if (!isValidTotp) {
        await logActivity({
          userId: String(user._id),
          userEmail: user.email,
          action: 'LOGIN_2FA_FAILED',
          resource: 'auth',
          details: 'Invalid 2FA TOTP code',
          headers: request.headers,
          severity: 'security',
        });
        return jsonError('Invalid two-factor authentication code', 401);
      }
    }

    // Reset lockout & create session
    const sessionId = crypto.randomUUID();
    const userAgent = request.headers.get('user-agent') || 'unknown';
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLoginAt = new Date();
    // Keep up to 5 recent active sessions
    user.sessions = [
      ...user.sessions.filter((s) => s.expiresAt > new Date()).slice(-4),
      { sessionId, userAgent, ipAddress: ip, createdAt: new Date(), expiresAt },
    ];
    await user.save();

    const accessToken = await signAccessToken({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
      sessionId,
    });

    const refreshToken = await signRefreshToken({
      sub: String(user._id),
      sessionId,
    });

    await logActivity({
      userId: String(user._id),
      userEmail: user.email,
      action: 'LOGIN_SUCCESS',
      resource: 'auth',
      details: `Logged in as ${user.role}`,
      headers: request.headers,
      severity: 'info',
    });

    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          twoFactorEnabled: user.twoFactorEnabled,
        },
      },
    });

    response.cookies.set(ACCESS_COOKIE_NAME, accessToken, getCookieOptions(2 * 60 * 60));
    response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(7 * 24 * 60 * 60));

    return response;
  } catch (err) {
    console.error('[Login Error]', err);
    return jsonError('Internal server error', 500);
  }
}
