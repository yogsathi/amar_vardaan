import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { SeoRedirect } from '@/models/SeoRedirect';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { redirectSchema } from '@/lib/validations';

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'seo:manage');
  if (error || !ctx) return error!;

  try {
    const redirects = await SeoRedirect.find().sort({ createdAt: -1 }).lean();
    return jsonSuccess({ redirects });
  } catch (err) {
    console.error('[GET Redirects Error]', err);
    return jsonError('Failed to load redirects', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'seo:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const parsed = redirectSchema.safeParse(body);
    if (!parsed.success) return jsonError('Validation failed', 400, parsed.error.flatten());

    const redirect = await SeoRedirect.create(parsed.data);
    return jsonSuccess({ redirect }, 201);
  } catch (err) {
    console.error('[POST Redirect Error]', err);
    return jsonError('Failed to create redirect', 500);
  }
}

export async function DELETE(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'seo:manage');
  if (error || !ctx) return error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);
  await SeoRedirect.findByIdAndDelete(id);
  return jsonSuccess({ deletedId: id });
}
