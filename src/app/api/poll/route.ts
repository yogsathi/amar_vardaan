import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { SiteSettings } from '@/models/SiteSettings';
import { jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`poll:${ip}`, 20, 60 * 1000);
    if (!rate.allowed) return jsonError('Too many votes. Please wait.', 429);

    const body = await request.json();
    const optionIndex = Number(body.optionIndex);
    if (!Number.isInteger(optionIndex) || optionIndex < 0) {
      return jsonError('Invalid option index', 400);
    }

    await connectDB();
    const settings = await SiteSettings.findOne({ key: 'global' });
    if (!settings || !settings.homepagePoll?.options?.[optionIndex]) {
      return jsonError('Poll option not found', 404);
    }

    settings.homepagePoll.options[optionIndex].votes += 1;
    await settings.save();

    return jsonSuccess({ poll: settings.homepagePoll });
  } catch (err) {
    console.error('[POST Poll Error]', err);
    return jsonError('Failed to record vote', 500);
  }
}
