import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { GalleryItem } from '@/models/GalleryItem';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { sanitizeSlug } from '@/lib/sanitize';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const scope = searchParams.get('scope');
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 20)));

    const query: Record<string, unknown> = {};
    if (type === 'photo' || type === 'video') query.type = type;
    if (scope !== 'admin') query.isPublished = true;

    const items = await GalleryItem.find(query)
      .sort({ publishedAt: -1 })
      .limit(limit)
      .populate('category', 'name slug')
      .lean();

    return jsonSuccess({ items });
  } catch (err) {
    console.error('[GET Gallery Error]', err);
    return jsonError('Failed to load gallery items', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'media:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    if (!body.title || !body.thumbnailUrl || !['photo', 'video'].includes(body.type)) {
      return jsonError('Title, type, and thumbnailUrl are required', 400);
    }

    const baseSlug = sanitizeSlug(body.title) || `gallery-${Date.now()}`;
    let slug = baseSlug;
    let i = 1;
    while (await GalleryItem.exists({ slug })) {
      slug = `${baseSlug}-${i++}`;
    }

    const item = await GalleryItem.create({
      title: String(body.title).trim(),
      slug,
      type: body.type,
      description: String(body.description || '').trim(),
      thumbnailUrl: String(body.thumbnailUrl).trim(),
      mediaUrl: String(body.mediaUrl || '').trim(),
      photos: Array.isArray(body.photos) ? body.photos : [],
      category: body.category || null,
      isPublished: body.isPublished !== false,
      createdBy: ctx.user.sub,
    });

    return jsonSuccess({ item }, 201);
  } catch (err) {
    console.error('[POST Gallery Error]', err);
    return jsonError('Failed to create gallery item', 500);
  }
}

export async function DELETE(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'media:manage');
  if (error || !ctx) return error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);
  await GalleryItem.findByIdAndDelete(id);
  return jsonSuccess({ deletedId: id });
}
