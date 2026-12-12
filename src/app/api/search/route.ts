import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { Category } from '@/models/Category';
import { User } from '@/models/User';
import { escapeRegex } from '@/lib/sanitize';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { jsonSuccess, jsonError } from '@/lib/apiHelpers';

export async function GET(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`search:${ip}`, 60, 60 * 1000);
    if (!rate.allowed) return jsonError('Search rate limit exceeded', 429);

    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();
    const categorySlug = searchParams.get('category');
    const authorSlug = searchParams.get('author');
    const dateFrom = searchParams.get('from');
    const dateTo = searchParams.get('to');
    const suggest = searchParams.get('suggest') === 'true';
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(30, Math.max(1, Number(searchParams.get('limit') || 12)));

    const query: Record<string, unknown> = {
      status: 'published',
      publishedAt: { $lte: new Date() },
    };

    if (categorySlug) {
      const cat = await Category.findOne({ slug: categorySlug }).select('_id');
      if (cat) query.category = cat._id;
    }

    if (authorSlug) {
      const author = await User.findOne({ slug: authorSlug }).select('_id');
      if (author) query.author = author._id;
    }

    if (dateFrom || dateTo) {
      const dateFilter: Record<string, Date> = {};
      if (dateFrom) dateFilter.$gte = new Date(dateFrom);
      if (dateTo) dateFilter.$lte = new Date(dateTo);
      query.publishedAt = { ...(query.publishedAt as object), ...dateFilter };
    }

    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      query.$or = [
        { title: rx },
        { subtitle: rx },
        { shortDescription: rx },
        { tags: rx },
        { keywords: rx },
      ];
    }

    if (suggest) {
      const suggestions = await Article.find(query)
        .sort({ publishedAt: -1 })
        .limit(6)
        .select('title slug category publishedAt')
        .populate('category', 'name slug')
        .lean();
      return jsonSuccess({ suggestions });
    }

    const [articles, total] = await Promise.all([
      Article.find(query)
        .sort({ publishedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-content -revisions')
        .populate('category', 'name slug')
        .populate('author', 'name slug')
        .lean(),
      Article.countDocuments(query),
    ]);

    return jsonSuccess({
      articles,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[Search Error]', err);
    return jsonError('Search failed', 500);
  }
}
