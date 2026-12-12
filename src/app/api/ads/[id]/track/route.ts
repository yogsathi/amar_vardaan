import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { Advertisement } from '@/models/Advertisement';
import { jsonSuccess, jsonError } from '@/lib/apiHelpers';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const body = await request.json().catch(() => ({}));
    const event = body.event === 'click' ? 'clicks' : 'impressions';

    await connectDB();
    await Advertisement.findByIdAndUpdate(id, { $inc: { [event]: 1 } });
    return jsonSuccess({ tracked: event });
  } catch {
    return jsonError('Tracking failed', 500);
  }
}
