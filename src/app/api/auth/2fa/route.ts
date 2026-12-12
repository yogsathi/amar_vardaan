import { NextRequest } from 'next/server';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { User } from '@/models/User';
import { logActivity } from '@/lib/audit';

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request);
  if (error || !ctx) return error!;

  try {
    const body = await request.json().catch(() => ({}));
    const action = body.action as 'generate' | 'enable' | 'disable';

    const user = await User.findById(ctx.user.sub).select('+twoFactorSecret');
    if (!user) return jsonError('User not found', 404);

    if (action === 'generate') {
      const secret = authenticator.generateSecret();
      const otpauth = authenticator.keyuri(user.email, 'Amar Vardan Magazine', secret);
      const qrDataUrl = await QRCode.toDataURL(otpauth);

      user.twoFactorSecret = secret;
      await user.save();

      return jsonSuccess({ secret, qrDataUrl });
    }

    if (action === 'enable') {
      const code = String(body.code || '').trim();
      if (!user.twoFactorSecret || !authenticator.check(code, user.twoFactorSecret)) {
        return jsonError('Invalid verification code', 400);
      }
      user.twoFactorEnabled = true;
      await user.save();

      await logActivity({
        userId: String(user._id),
        userEmail: user.email,
        action: '2FA_ENABLED',
        resource: 'auth',
        headers: request.headers,
        severity: 'security',
      });

      return jsonSuccess({ twoFactorEnabled: true });
    }

    if (action === 'disable') {
      user.twoFactorEnabled = false;
      user.twoFactorSecret = undefined;
      await user.save();

      await logActivity({
        userId: String(user._id),
        userEmail: user.email,
        action: '2FA_DISABLED',
        resource: 'auth',
        headers: request.headers,
        severity: 'security',
      });

      return jsonSuccess({ twoFactorEnabled: false });
    }

    return jsonError('Invalid 2FA action', 400);
  } catch (err) {
    console.error('[2FA Error]', err);
    return jsonError('Failed to process 2FA request', 500);
  }
}
