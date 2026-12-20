import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { User } from '@/models/User';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from '@/lib/auth';
import { userUpdateSchema } from '@/lib/validations';
import { hashPassword } from '@/lib/password';
import { logActivity } from '@/lib/audit';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'users:manage');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const body = await request.json();
    const parsed = userUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Validation failed', 400, parsed.error.flatten());
    }

    const target = await User.findById(id);
    if (!target) return jsonError('User not found', 404);

    if (
      (target.role === 'super_admin' || parsed.data.role === 'super_admin') &&
      ctx.user.role !== 'super_admin'
    ) {
      return jsonError('Only Super Admin can modify Super Admin accounts', 403);
    }

    if (parsed.data.name !== undefined) target.name = parsed.data.name;
    if (parsed.data.email !== undefined) {
      const normalizedEmail = parsed.data.email.toLowerCase().trim();
      if (normalizedEmail !== target.email) {
        const conflict = await User.exists({ email: normalizedEmail, _id: { $ne: target._id } });
        if (conflict) return jsonError('Another user already uses this email', 409);
        target.email = normalizedEmail;
      }
    }
    if (parsed.data.role !== undefined) target.role = parsed.data.role;
    if (parsed.data.bio !== undefined) target.bio = parsed.data.bio;
    if (parsed.data.avatar !== undefined) target.avatar = parsed.data.avatar;
    if (parsed.data.isActive !== undefined) {
      if (String(target._id) === ctx.user.sub && !parsed.data.isActive) {
        return jsonError('You cannot deactivate your own account', 400);
      }
      target.isActive = parsed.data.isActive;
      if (parsed.data.isActive) {
        target.approvalStatus = 'approved';
      }
    }
    if (parsed.data.socialLinks !== undefined) target.socialLinks = parsed.data.socialLinks;
    if (parsed.data.customPermissions !== undefined) {
      target.customPermissions = parsed.data.customPermissions;
    }
    if (parsed.data.password) {
      target.passwordHash = await hashPassword(parsed.data.password);
      target.sessions = [];
    }

    await target.save();

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'USER_UPDATED',
      resource: 'user',
      resourceId: id,
      details: `Updated user ${target.email} (role: ${target.role}, active: ${target.isActive})`,
      headers: request.headers,
      severity: 'security',
    });

    const isSelfPasswordChange =
      Boolean(parsed.data.password) && String(target._id) === ctx.user.sub;

    const response = NextResponse.json({
      success: true,
      data: {
        requiresRelogin: isSelfPasswordChange,
        user: {
          _id: target._id,
          name: target.name,
          email: target.email,
          role: target.role,
          isActive: target.isActive,
        },
      },
    });

    if (isSelfPasswordChange) {
      response.cookies.delete(ACCESS_COOKIE_NAME);
      response.cookies.delete(REFRESH_COOKIE_NAME);
    }

    return response;
  } catch (err) {
    console.error('[PUT User Error]', err);
    return jsonError('Failed to update user', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'users:manage');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    if (id === ctx.user.sub) {
      return jsonError('You cannot delete your own account', 400);
    }

    const target = await User.findById(id);
    if (!target) return jsonError('User not found', 404);
    if (target.role === 'super_admin' && ctx.user.role !== 'super_admin') {
      return jsonError('Only Super Admin can delete a Super Admin', 403);
    }

    await target.deleteOne();

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'USER_DELETED',
      resource: 'user',
      resourceId: id,
      details: `Deleted user ${target.email}`,
      headers: request.headers,
      severity: 'security',
    });

    return jsonSuccess({ deletedId: id });
  } catch (err) {
    console.error('[DELETE User Error]', err);
    return jsonError('Failed to delete user', 500);
  }
}
