import { NextRequest } from 'next/server';
import { Media } from '@/models/Media';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { uploadMediaFile } from '@/lib/cloudinary';
import { escapeRegex } from '@/lib/sanitize';
import { logActivity } from '@/lib/audit';

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'media:manage');
  if (error || !ctx) return error!;

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const q = searchParams.get('q');
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(60, Math.max(1, Number(searchParams.get('limit') || 24)));

    const query: Record<string, unknown> = {};
    if (type === 'image' || type === 'video') query.resourceType = type;
    if (q && q.trim()) {
      const rx = new RegExp(escapeRegex(q.trim()), 'i');
      query.$or = [{ title: rx }, { altText: rx }, { caption: rx }];
    }

    const [items, total] = await Promise.all([
      Media.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('uploadedBy', 'name email')
        .lean(),
      Media.countDocuments(query),
    ]);

    return jsonSuccess({
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[GET Media Error]', err);
    return jsonError('Failed to fetch media', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'media:manage');
  if (error || !ctx) return error!;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = String(formData.get('title') || '').trim();
    const altText = String(formData.get('altText') || '').trim();
    const caption = String(formData.get('caption') || '').trim();

    if (!file) {
      return jsonError('No file provided', 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadMediaFile(buffer, file.type, file.name);

    const media = await Media.create({
      title: title || file.name.replace(/\.[^/.]+$/, ''),
      url: uploaded.url,
      publicId: uploaded.publicId,
      resourceType: uploaded.resourceType,
      format: uploaded.format,
      width: uploaded.width,
      height: uploaded.height,
      sizeBytes: uploaded.sizeBytes,
      altText: altText || title || file.name,
      caption,
      uploadedBy: ctx.user.sub,
    });

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'MEDIA_UPLOADED',
      resource: 'media',
      resourceId: String(media._id),
      details: `Uploaded ${media.resourceType}: ${media.title}`,
      headers: request.headers,
    });

    return jsonSuccess({ media }, 201);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upload failed';
    console.error('[POST Media Error]', err);
    return jsonError(message, 400);
  }
}
