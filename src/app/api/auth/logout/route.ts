import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  verifyAccessToken,
} from '@/lib/auth';
import { User } from '@/models/User';
import { logActivity } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyAccessToken(token);
      if (payload) {
        await connectDB();
        await User.findByIdAndUpdate(payload.sub, {
          $pull: { sessions: { sessionId: payload.sessionId } },
        });
        await logActivity({
          userId: payload.sub,
          userEmail: payload.email,
          action: 'LOGOUT',
          resource: 'auth',
          headers: request.headers,
        });
      }
    }
  } catch (err) {
    console.error('[Logout Error]', err);
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete(ACCESS_COOKIE_NAME);
  response.cookies.delete(REFRESH_COOKIE_NAME);
  return response;
}
