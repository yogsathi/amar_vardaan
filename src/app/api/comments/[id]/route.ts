import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { Comment } from '@/models/Comment';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'comments:moderate');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const body = await request.json();
    if (!['pending', 'approved', 'rejected'].includes(body.status)) {
      return jsonError('Invalid status', 400);
    }

    const updated = await Comment.findByIdAndUpdate(id, { status: body.status }, { new: true });
    if (!updated) return jsonError('Comment not found', 404);
    return jsonSuccess({ comment: updated });
  } catch (err) {
    console.error('[PUT Comment Error]', err);
    return jsonError('Failed to update comment', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'comments:moderate');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);
    await Comment.findByIdAndDelete(id);
    return jsonSuccess({ deletedId: id });
  } catch (err) {
    console.error('[DELETE Comment Error]', err);
    return jsonError('Failed to delete comment', 500);
  }
}
