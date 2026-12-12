import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { Advertisement } from '@/models/Advertisement';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { advertisementSchema } from '@/lib/validations';
import { logActivity } from '@/lib/audit';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'ads:manage');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const body = await request.json();
    const parsed = advertisementSchema.safeParse(body);
    if (!parsed.success) return jsonError('Validation failed', 400, parsed.error.flatten());

    const data = parsed.data;
    const updated = await Advertisement.findByIdAndUpdate(
      id,
      {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
      { new: true }
    );
    if (!updated) return jsonError('Advertisement not found', 404);

    return jsonSuccess({ ad: updated });
  } catch (err) {
    console.error('[PUT Ad Error]', err);
    return jsonError('Failed to update advertisement', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'ads:manage');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const deleted = await Advertisement.findByIdAndDelete(id);
    if (!deleted) return jsonError('Advertisement not found', 404);

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'AD_DELETED',
      resource: 'advertisement',
      resourceId: id,
      details: `Deleted ad "${deleted.title}"`,
      headers: request.headers,
    });

    return jsonSuccess({ deletedId: id });
  } catch (err) {
    console.error('[DELETE Ad Error]', err);
    return jsonError('Failed to delete advertisement', 500);
  }
}
