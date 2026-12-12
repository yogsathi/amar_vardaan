import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { OutreachCampaign } from '@/models/OutreachCampaign';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { outreachSchema } from '@/lib/validations';

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'seo:manage');
  if (error || !ctx) return error!;

  try {
    const campaigns = await OutreachCampaign.find().sort({ updatedAt: -1 }).lean();
    return jsonSuccess({ campaigns });
  } catch (err) {
    console.error('[GET Outreach Error]', err);
    return jsonError('Failed to load outreach campaigns', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'seo:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const parsed = outreachSchema.safeParse(body);
    if (!parsed.success) return jsonError('Validation failed', 400, parsed.error.flatten());

    const campaign = await OutreachCampaign.create({
      ...parsed.data,
      followUpDate: parsed.data.followUpDate ? new Date(parsed.data.followUpDate) : undefined,
      createdBy: ctx.user.sub,
    });
    return jsonSuccess({ campaign }, 201);
  } catch (err) {
    console.error('[POST Outreach Error]', err);
    return jsonError('Failed to create outreach campaign', 500);
  }
}

export async function PUT(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'seo:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const { id, ...rest } = body;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);
    const parsed = outreachSchema.safeParse(rest);
    if (!parsed.success) return jsonError('Validation failed', 400, parsed.error.flatten());

    const updated = await OutreachCampaign.findByIdAndUpdate(
      id,
      {
        ...parsed.data,
        followUpDate: parsed.data.followUpDate ? new Date(parsed.data.followUpDate) : undefined,
      },
      { new: true }
    );
    return jsonSuccess({ campaign: updated });
  } catch (err) {
    console.error('[PUT Outreach Error]', err);
    return jsonError('Failed to update outreach campaign', 500);
  }
}

export async function DELETE(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'seo:manage');
  if (error || !ctx) return error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);
  await OutreachCampaign.findByIdAndDelete(id);
  return jsonSuccess({ deletedId: id });
}
