import { NextRequest } from 'next/server';
import { User } from '@/models/User';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { userCreateSchema } from '@/lib/validations';
import { hashPassword } from '@/lib/password';
import { sanitizeSlug } from '@/lib/sanitize';
import { logActivity } from '@/lib/audit';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const purpose = searchParams.get('purpose');

  // Allow editors/authors to fetch minimal author list for article attribution
  const requiredPerm = purpose === 'authors' ? 'articles:read' : 'users:manage';
  const { ctx, error } = await requireAuth(request, requiredPerm);
  if (error || !ctx) return error!;

  try {
    const selectFields =
      purpose === 'authors'
        ? 'name slug role avatar isActive'
        : 'name slug email role city bio avatar socialLinks isActive approvalStatus customPermissions twoFactorEnabled lastLoginAt createdAt';

    const users = await User.find(purpose === 'authors' ? { isActive: true } : {})
      .sort({ createdAt: -1 })
      .select(selectFields)
      .lean();

    return jsonSuccess({ users });
  } catch (err) {
    console.error('[GET Users Error]', err);
    return jsonError('Failed to load users', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'users:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const parsed = userCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Validation failed', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    if (data.role === 'super_admin' && ctx.user.role !== 'super_admin') {
      return jsonError('Only Super Admin can create another Super Admin', 403);
    }

    const existing = await User.exists({ email: data.email.toLowerCase() });
    if (existing) {
      return jsonError('User with this email already exists', 409);
    }

    const baseSlug = sanitizeSlug(data.name) || 'author';
    let slug = baseSlug;
    let i = 1;
    while (await User.exists({ slug })) {
      slug = `${baseSlug}-${i++}`;
    }

    const passwordHash = await hashPassword(data.password);
    const user = await User.create({
      name: data.name,
      slug,
      email: data.email.toLowerCase(),
      passwordHash,
      role: data.role,
      bio: data.bio,
      avatar: data.avatar,
      isActive: data.isActive,
      customPermissions: data.customPermissions || [],
    });

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'USER_CREATED',
      resource: 'user',
      resourceId: String(user._id),
      details: `Created user ${user.email} with role ${user.role}`,
      headers: request.headers,
      severity: 'security',
    });

    return jsonSuccess(
      {
        user: {
          _id: user._id,
          name: user.name,
          slug: user.slug,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
        },
      },
      201
    );
  } catch (err) {
    console.error('[POST User Error]', err);
    return jsonError('Failed to create user', 500);
  }
}
