import { ActivityLog } from '@/models/ActivityLog';
import { getClientIp } from './rateLimit';

export async function logActivity(params: {
  userId?: string | null;
  userEmail?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: string;
  headers?: Headers;
  severity?: 'info' | 'warning' | 'security';
}) {
  try {
    const ipAddress = params.headers ? getClientIp(params.headers) : '';
    const userAgent = params.headers ? params.headers.get('user-agent') || '' : '';

    await ActivityLog.create({
      user: params.userId || null,
      userEmail: params.userEmail || 'system',
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId || '',
      details: params.details || '',
      ipAddress,
      userAgent,
      severity: params.severity || 'info',
    });
  } catch (err) {
    console.error('[Audit Log Error]', err);
  }
}
