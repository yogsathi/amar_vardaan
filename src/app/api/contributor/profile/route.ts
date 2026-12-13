import { NextRequest } from 'next/server';
import { z } from 'zod';
import { User } from '@/models/User';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { stripAllHtml } from '@/lib/sanitize';

const profileSchema = z.object({
  name: z.string().min(2).max(120),
  city: z.string().max(120).optional().default(''),
  bio: z.string().max(1000).optional().default(''),
  socialLinks: z
    .object({
      x: z.string().max(200).optional().default(''),
      linkedin: z.string().max(200).optional().default(''),
      instagram: z.string().max(200).optional().default(''),
    })
    .optional(),
});

export async function PUT(request: NextRequest) {
  const { ctx, error } = await requireAuth(request);
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Invalid profile data', 400, parsed.error.flatten());
    }

    const updated = await User.findByIdAndUpdate(
      ctx.user.sub,
      {
        name: stripAllHtml(parsed.data.name),
        city: stripAllHtml(parsed.data.city || ''),
        bio: stripAllHtml(parsed.data.bio || ''),
        ...(parsed.data.socialLinks ? { socialLinks: parsed.data.socialLinks } : {}),
      },
      { new: true }
    ).select('name slug email role city bio avatar socialLinks');

    return jsonSuccess({ user: updated });
  } catch (err) {
    console.error('[PUT Contributor Profile Error]', err);
    return jsonError('Failed to update profile', 500);
  }
}
