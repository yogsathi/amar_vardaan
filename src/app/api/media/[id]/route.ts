import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { Media } from '@/models/Media';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { deleteMediaFile } from '@/lib/cloudinary';
import { logActivity } from '@/lib/audit';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'media:manage');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const body = await request.json();
    const updated = await Media.findByIdAndUpdate(
      id,
      {
        title: String(body.title || '').trim(),
        altText: String(body.altText || '').trim(),
        caption: String(body.caption || '').trim(),
      },
      { new: true }
    );
    if (!updated) return jsonError('Media not found', 404);

    return jsonSuccess({ media: updated });
  } catch (err) {
    console.error('[PUT Media Error]', err);
    return jsonError('Failed to update media', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'media:manage');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const media = await Media.findById(id);
    if (!media) return jsonError('Media not found', 404);

    await deleteMediaFile(media.publicId, media.resourceType);
    await media.deleteOne();

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'MEDIA_DELETED',
      resource: 'media',
      resourceId: id,
      details: `Deleted media "${media.title}"`,
      headers: request.headers,
      severity: 'warning',
    });

    return jsonSuccess({ deletedId: id });
  } catch (err) {
    console.error('[DELETE Media Error]', err);
    return jsonError('Failed to delete media', 500);
  }
}
