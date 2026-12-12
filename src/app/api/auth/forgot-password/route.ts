import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { forgotPasswordSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { sendEmail } from '@/lib/mailer';
import { env } from '@/lib/env';
import { logActivity } from '@/lib/audit';
import { jsonError } from '@/lib/apiHelpers';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`forgot-pwd:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError('Too many requests. Please try again later.', 429);
    }

    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Valid email is required', 400);
    }

    await connectDB();
    const user = await User.findOne({ email: parsed.data.email.toLowerCase(), isActive: true });

    // Always return generic success message to prevent email enumeration
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

      user.passwordResetToken = hashedToken;
      user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      await user.save();

      const resetUrl = `${env.SITE_URL}/admin/reset-password?token=${rawToken}`;
      await sendEmail({
        to: user.email,
        subject: 'Amar Vardan Magazine - Password Reset Request',
        html: `
          <h2>Password Reset Request</h2>
          <p>Hello ${user.name},</p>
          <p>You requested a password reset for your Amar Vardan Magazine CMS account. Click the link below to set a new password (valid for 30 minutes):</p>
          <p><a href="${resetUrl}">${resetUrl}</a></p>
          <p>If you did not request this, please ignore this email.</p>
        `,
      });

      await logActivity({
        userId: String(user._id),
        userEmail: user.email,
        action: 'PASSWORD_RESET_REQUESTED',
        resource: 'auth',
        headers: request.headers,
        severity: 'security',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'If an active account exists for this email, a reset link has been sent.',
    });
  } catch (err) {
    console.error('[Forgot Password Error]', err);
    return jsonError('Internal server error', 500);
  }
}
