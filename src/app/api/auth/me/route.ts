import { NextRequest } from 'next/server';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { User } from '@/models/User';

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request);
  if (error || !ctx) return error!;

  const user = await User.findById(ctx.user.sub).select(
    'name slug email role city bio avatar socialLinks isActive approvalStatus twoFactorEnabled lastLoginAt sessions'
  );
  if (!user) {
    return jsonError('User not found', 404);
  }

  return jsonSuccess({ user });
}
