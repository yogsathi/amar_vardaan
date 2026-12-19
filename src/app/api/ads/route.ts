import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { Advertisement } from '@/models/Advertisement';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { advertisementSchema } from '@/lib/validations';
import { logActivity } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const placement = searchParams.get('placement');

    if (scope === 'admin') {
      const { error } = await requireAuth(request, 'ads:manage');
      if (error) return error;
      const ads = await Advertisement.find().sort({ createdAt: -1 }).lean();
      return jsonSuccess({ ads });
    }

    const now = new Date();
    const query: Record<string, unknown> = {
      isActive: true,
      $and: [
        { $or: [{ startDate: null }, { startDate: { $exists: false } }, { startDate: { $lte: now } }] },
        { $or: [{ endDate: null }, { endDate: { $exists: false } }, { endDate: { $gte: now } }] },
      ],
    };
    if (placement) query.placement = placement;

    const ads = await Advertisement.find(query).sort({ createdAt: -1 }).lean();
    return jsonSuccess({ ads });
  } catch (err) {
    console.error('[GET Ads Error]', err);
    return jsonError('Failed to fetch advertisements', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'ads:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const parsed = advertisementSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Validation failed', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    const targetPlacements =
      data.placements && data.placements.length > 0 ? data.placements : [data.placement];

    const createdAds = await Promise.all(
      targetPlacements.map((pl) =>
        Advertisement.create({
          title: data.title,
          placement: pl,
          imageUrl: data.imageUrl,
          targetUrl: data.targetUrl,
          altText: data.altText,
          htmlCode: data.htmlCode,
          heightPx: data.heightPx ?? 0,
          widthPercent: data.widthPercent ?? 100,
          startDate: data.startDate ? new Date(data.startDate) : undefined,
          endDate: data.endDate ? new Date(data.endDate) : undefined,
          isActive: data.isActive,
          createdBy: ctx.user.sub,
        })
      )
    );

    const ad = createdAds[0];

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'AD_CREATED',
      resource: 'advertisement',
      resourceId: String(ad._id),
      details: `Created ad "${ad.title}" (${targetPlacements.join(', ')})`,
      headers: request.headers,
    });

    return jsonSuccess({ ad, ads: createdAds }, 201);
  } catch (err) {
    console.error('[POST Ad Error]', err);
    return jsonError('Failed to create advertisement', 500);
  }
}
