import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { SiteSettings } from '@/models/SiteSettings';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { logActivity } from '@/lib/audit';
import { getOrCreateSettings } from '@/lib/settings';

export async function GET() {
  try {
    const settings = await getOrCreateSettings();
    return jsonSuccess({ settings });
  } catch (err) {
    console.error('[GET Settings Error]', err);
    return jsonError('Failed to fetch settings', 500);
  }
}

export async function PUT(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'settings:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    await connectDB();

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      { $set: body },
      { new: true, upsert: true }
    );

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'SETTINGS_UPDATED',
      resource: 'settings',
      details: 'Updated website / homepage / SEO settings',
      headers: request.headers,
    });

    return jsonSuccess({ settings: updated });
  } catch (err) {
    console.error('[PUT Settings Error]', err);
    return jsonError('Failed to update settings', 500);
  }
}
