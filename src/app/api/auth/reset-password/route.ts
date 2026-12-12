import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { resetPasswordSchema } from '@/lib/validations';
import { hashPassword } from '@/lib/password';
import { logActivity } from '@/lib/audit';
import { jsonError } from '@/lib/apiHelpers';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Invalid input', 400, parsed.error.flatten());
    }

    const hashedToken = crypto
      .createHash('sha256')
      .update(parsed.data.token)
      .digest('hex');

    await connectDB();
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
      isActive: true,
    }).select('+passwordResetToken +passwordResetExpires');

    if (!user) {
      return jsonError('Reset token is invalid or has expired', 400);
    }

    user.passwordHash = await hashPassword(parsed.data.newPassword);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.sessions = []; // Revoke all existing sessions
    await user.save();

    await logActivity({
      userId: String(user._id),
      userEmail: user.email,
      action: 'PASSWORD_RESET_COMPLETED',
      resource: 'auth',
      headers: request.headers,
      severity: 'security',
    });

    return NextResponse.json({
      success: true,
      message: 'Password has been reset successfully. You may now log in.',
    });
  } catch (err) {
    console.error('[Reset Password Error]', err);
    return jsonError('Internal server error', 500);
  }
}
