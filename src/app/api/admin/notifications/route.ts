import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { Article } from '@/models/Article';
import { ContactSubmission } from '@/models/ContactSubmission';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth(request, 'dashboard:view');
  if (error) return error;

  try {
    await connectDB();
    const [pendingUsers, draftArticles, unreadContacts] = await Promise.all([
      User.countDocuments({ approvalStatus: 'pending' }),
      Article.countDocuments({ status: 'draft' }),
      ContactSubmission.countDocuments({ status: 'new' }),
    ]);

    return jsonSuccess({
      pendingUsers,
      draftArticles,
      unreadContacts,
      total: pendingUsers + draftArticles + unreadContacts,
    });
  } catch (err) {
    console.error('[GET Admin Notifications Error]', err);
    return jsonError('Failed to load notifications', 500);
  }
}
