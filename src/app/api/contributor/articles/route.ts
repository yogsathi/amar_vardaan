import { NextRequest } from 'next/server';
import { z } from 'zod';
import { Article } from '@/models/Article';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { sanitizeArticleHtml, sanitizeSlug, stripAllHtml } from '@/lib/sanitize';
import { calculateReadingTime } from '@/lib/utils';
import { logActivity } from '@/lib/audit';

const reportSchema = z.object({
  title: z.string().min(5, 'Headline must be at least 5 characters').max(220),
  subtitle: z.string().max(320).optional().default(''),
  shortDescription: z.string().min(10, 'Summary is required').max(500),
  content: z.string().min(20, 'Report content must be at least 20 characters'),
  category: z.string().min(1, 'Category is required'),
  featuredImage: z.string().max(500).optional().default(''),
  tags: z.array(z.string()).optional().default([]),
});

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'articles:create');
  if (error || !ctx) return error!;

  try {
    const [myReports, communityFeed] = await Promise.all([
      Article.find({ author: ctx.user.sub })
        .sort({ createdAt: -1 })
        .limit(50)
        .select('title slug shortDescription featuredImage status views createdAt publishedAt category')
        .populate('category', 'name slug')
        .lean(),
      Article.find({ status: 'published' })
        .sort({ publishedAt: -1 })
        .limit(10)
        .select('title slug shortDescription featuredImage publishedAt category author')
        .populate('category', 'name slug')
        .populate('author', 'name city role')
        .lean(),
    ]);

    return jsonSuccess({ myReports, communityFeed });
  } catch (err) {
    console.error('[GET Contributor Articles Error]', err);
    return jsonError('Failed to load contributor dashboard', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'articles:create');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Please check your report fields', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    const baseSlug = sanitizeSlug(data.title) || `report-${Date.now()}`;
    let finalSlug = baseSlug;
    let counter = 1;
    while (await Article.exists({ slug: finalSlug })) {
      finalSlug = `${baseSlug}-${counter++}`;
    }

    const cleanContent = sanitizeArticleHtml(data.content);
    const readingTime = calculateReadingTime(cleanContent);

    // Always saved as draft (Pending Admin Approval) so Admin/Editor reviews & publishes
    const article = await Article.create({
      title: stripAllHtml(data.title),
      subtitle: stripAllHtml(data.subtitle || ''),
      slug: finalSlug,
      shortDescription: stripAllHtml(data.shortDescription),
      content: cleanContent,
      featuredImage: data.featuredImage || '',
      featuredImageAlt: stripAllHtml(data.title),
      category: data.category,
      tags: data.tags.map((t) => t.toLowerCase().trim()).filter(Boolean),
      author: ctx.user.sub,
      status: 'draft',
      readingTime,
      seoTitle: stripAllHtml(data.title),
      seoDescription: stripAllHtml(data.shortDescription),
      revisions: [
        {
          title: stripAllHtml(data.title),
          subtitle: stripAllHtml(data.subtitle || ''),
          content: cleanContent,
          updatedBy: ctx.user.sub,
          updatedAt: new Date(),
          note: 'Submitted by contributor (pending admin approval)',
        },
      ],
    });

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'REPORT_SUBMITTED',
      resource: 'article',
      resourceId: String(article._id),
      details: `Contributor submitted "${article.title}" for approval`,
      headers: request.headers,
    });

    return jsonSuccess(
      {
        article,
        message: 'Report submitted! It is pending Admin/Editor approval before publishing.',
      },
      201
    );
  } catch (err) {
    console.error('[POST Contributor Article Error]', err);
    return jsonError('Failed to submit report', 500);
  }
}
