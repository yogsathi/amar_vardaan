import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Subscriber } from '@/models/Subscriber';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { newsletterSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'subscribers:manage');
  if (error || !ctx) return error!;

  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');
    const subscribers = await Subscriber.find().sort({ subscribedAt: -1 }).lean();

    if (format === 'csv') {
      const rows = [
        'Email,Name,Status,Source,SubscribedAt',
        ...subscribers.map(
          (s) =>
            `"${s.email}","${(s.name || '').replace(/"/g, '""')}","${s.status}","${s.source}","${new Date(s.subscribedAt).toISOString()}"`
        ),
      ];
      return new NextResponse(rows.join('\n'), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="amar-vardan-subscribers.csv"',
        },
      });
    }

    return jsonSuccess({ subscribers });
  } catch (err) {
    console.error('[GET Subscribers Error]', err);
    return jsonError('Failed to fetch subscribers', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`newsletter:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError('Too many requests. Please try again later.', 429);
    }

    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Please enter a valid email address', 400);
    }

    await connectDB();
    const existing = await Subscriber.findOne({ email: parsed.data.email.toLowerCase() });
    if (existing) {
      if (existing.status === 'unsubscribed') {
        existing.status = 'active';
        existing.subscribedAt = new Date();
        await existing.save();
        return jsonSuccess({ message: 'Subscription reactivated!' });
      }
      return jsonSuccess({ message: 'You are already subscribed to Amar Vardan Magazine.' });
    }

    await Subscriber.create({
      email: parsed.data.email.toLowerCase(),
      name: parsed.data.name,
      source: parsed.data.source,
      status: 'active',
    });

    return jsonSuccess({ message: 'Thank you for subscribing to Amar Vardan Magazine!' }, 201);
  } catch (err) {
    console.error('[POST Subscriber Error]', err);
    return jsonError('Failed to subscribe', 500);
  }
}
