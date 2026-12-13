import { NextRequest } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { hashPassword } from '@/lib/password';
import { sanitizeSlug, stripAllHtml } from '@/lib/sanitize';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { logActivity } from '@/lib/audit';
import { jsonError, jsonSuccess } from '@/lib/apiHelpers';

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required').max(120),
  email: z.string().email('Valid email is required').max(120),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
  role: z.enum(['reporter', 'author', 'editor']).default('reporter'),
  city: z.string().max(120).optional().default(''),
  bio: z.string().max(600).optional().default(''),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError('Too many registration attempts. Please try again later.', 429);
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Please check your registration details', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    await connectDB();

    const existing = await User.exists({ email: data.email.toLowerCase() });
    if (existing) {
      return jsonError('An account with this email already exists', 409);
    }

    const baseSlug = sanitizeSlug(data.name) || 'contributor';
    let slug = baseSlug;
    let i = 1;
    while (await User.exists({ slug })) {
      slug = `${baseSlug}-${i++}`;
    }

    const passwordHash = await hashPassword(data.password);
    const user = await User.create({
      name: stripAllHtml(data.name),
      slug,
      email: data.email.toLowerCase(),
      passwordHash,
      role: data.role,
      city: stripAllHtml(data.city || ''),
      bio: stripAllHtml(data.bio || ''),
      isActive: false,
      approvalStatus: 'pending',
    });

    await logActivity({
      userId: String(user._id),
      userEmail: user.email,
      action: 'CONTRIBUTOR_REGISTERED',
      resource: 'user',
      resourceId: String(user._id),
      details: `Registered for role "${user.role}" (pending admin approval)`,
      headers: request.headers,
      severity: 'info',
    });

    return jsonSuccess(
      {
        message:
          'Registration submitted! An Admin will review and approve your account before you can sign in.',
      },
      201
    );
  } catch (err) {
    console.error('[Register Error]', err);
    return jsonError('Registration failed', 500);
  }
}
