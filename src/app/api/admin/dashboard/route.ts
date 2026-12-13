import { NextRequest } from 'next/server';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { Article } from '@/models/Article';
import { Category } from '@/models/Category';
import { User } from '@/models/User';
import { Subscriber } from '@/models/Subscriber';
import { ContactSubmission } from '@/models/ContactSubmission';
import { ActivityLog } from '@/models/ActivityLog';

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'dashboard:view');
  if (error || !ctx) return error!;

  try {
    const [
      totalArticles,
      publishedArticles,
      draftArticles,
      scheduledArticles,
      totalCategories,
      totalUsers,
      totalSubscribers,
      unreadContacts,
      viewsAgg,
      popularArticles,
      recentActivities,
      categoryStats,
      dailyActivity,
    ] = await Promise.all([
      Article.countDocuments(),
      Article.countDocuments({ status: 'published' }),
      Article.countDocuments({ status: 'draft' }),
      Article.countDocuments({ status: 'scheduled' }),
      Category.countDocuments(),
      User.countDocuments(),
      Subscriber.countDocuments({ status: 'active' }),
      ContactSubmission.countDocuments({ status: 'new' }),
      Article.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' } } }]),
      Article.find({ status: 'published' })
        .sort({ views: -1 })
        .limit(6)
        .select('title slug views publishedAt category')
        .populate('category', 'name slug')
        .lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
      Article.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: '$category', count: { $sum: 1 }, views: { $sum: '$views' } } },
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'categoryDoc',
          },
        },
        { $unwind: { path: '$categoryDoc', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            name: { $ifNull: ['$categoryDoc.name', 'Uncategorized'] },
            count: 1,
            views: 1,
          },
        },
        { $sort: { views: -1 } },
        { $limit: 8 },
      ]),
      ActivityLog.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            events: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    // Build continuous 7-day series
    const activityMap = new Map(
      (dailyActivity as { _id: string; events: number }[]).map((d) => [d._id, d.events])
    );
    const sevenDaySeries = Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
      const key = dt.toISOString().slice(0, 10);
      const label = dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      return { date: key, label, events: activityMap.get(key) || 0 };
    });

    return jsonSuccess({
      stats: {
        totalArticles,
        publishedArticles,
        draftArticles,
        scheduledArticles,
        totalCategories,
        totalUsers,
        totalSubscribers,
        unreadContacts,
        totalViews: viewsAgg[0]?.totalViews || 0,
      },
      popularArticles,
      recentActivities,
      categoryStats,
      sevenDaySeries,
    });
  } catch (err) {
    console.error('[Dashboard Error]', err);
    return jsonError('Failed to load dashboard analytics', 500);
  }
}
