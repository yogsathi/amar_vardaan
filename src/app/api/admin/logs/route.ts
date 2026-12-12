import { NextRequest } from 'next/server';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { ActivityLog } from '@/models/ActivityLog';

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'logs:view');
  if (error || !ctx) return error!;

  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 30)));
    const severity = searchParams.get('severity');

    const query: Record<string, unknown> = {};
    if (severity && ['info', 'warning', 'security'].includes(severity)) {
      query.severity = severity;
    }

    const [logs, total] = await Promise.all([
      ActivityLog.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments(query),
    ]);

    return jsonSuccess({
      logs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[Logs Error]', err);
    return jsonError('Failed to fetch activity logs', 500);
  }
}
