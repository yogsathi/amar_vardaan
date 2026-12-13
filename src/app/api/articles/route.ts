import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { Category } from '@/models/Category';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { articleSchema } from '@/lib/validations';
import { sanitizeArticleHtml, sanitizeSlug, escapeRegex } from '@/lib/sanitize';
import { calculateReadingTime } from '@/lib/utils';
import { hasPermission } from '@/lib/rbac';
import { logActivity } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 12)));
    const categorySlug = searchParams.get('category');
    const status = searchParams.get('status');
    const tag = searchParams.get('tag');
    const search = searchParams.get('q');
    const featured = searchParams.get('featured');
    const breaking = searchParams.get('breaking');
    const trending = searchParams.get('trending');
    const editorsPick = searchParams.get('editorsPick');
    const authorId = searchParams.get('author');

    const query: Record<string, unknown> = {};

    if (scope === 'admin') {
      const { ctx, error } = await requireAuth(request, 'articles:read');
      if (error || !ctx) return error!;
      if (status && ['draft', 'published', 'scheduled'].includes(status)) {
        query.status = status;
      }
      if (!hasPermission(ctx.user.role, 'articles:edit_any')) {
        // Authors/reporters can still see all or filter by own; let's allow viewing all in list
      }
    } else {
      query.status = 'published';
      query.publishedAt = { $lte: new Date() };
    }

    if (categorySlug) {
      const cat = await Category.findOne({ slug: categorySlug.toLowerCase() }).select('_id');
      if (cat) {
        query.$or = [{ category: cat._id }, { subcategory: cat._id }];
      } else {
        return jsonSuccess({ articles: [], pagination: { page, limit, total: 0, pages: 0 } });
      }
    }

    if (tag) query.tags = tag.toLowerCase();
    if (featured === 'true') query.isFeatured = true;
    if (breaking === 'true') query.isBreaking = true;
    if (trending === 'true') query.isTrending = true;
    if (editorsPick === 'true') query.isEditorsPick = true;
    if (authorId) query.author = authorId;

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      query.$and = [
        ...(Array.isArray(query.$and) ? query.$and : []),
        { $or: [{ title: rx }, { shortDescription: rx }, { tags: rx }] },
      ];
    }

    const [articles, total] = await Promise.all([
      Article.find(query)
        .sort(scope === 'admin' ? { updatedAt: -1 } : { publishedAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-content -revisions')
        .populate('category', 'name slug')
        .populate('subcategory', 'name slug')
        .populate('author', 'name slug avatar')
        .lean(),
      Article.countDocuments(query),
    ]);

    return jsonSuccess({
      articles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('[GET Articles Error]', err);
    return jsonError('Failed to fetch articles', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'articles:create');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const parsed = articleSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Validation failed', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    if (
      (data.status === 'published' || data.status === 'scheduled') &&
      !hasPermission(ctx.user.role, 'articles:publish')
    ) {
      return jsonError(
        'Your role can only save drafts. An Editor or Admin must publish or schedule articles.',
        403
      );
    }

    const baseSlug = sanitizeSlug(data.slug || data.title) || `article-${Date.now()}`;
    let finalSlug = baseSlug;
    let counter = 1;
    while (await Article.exists({ slug: finalSlug })) {
      finalSlug = `${baseSlug}-${counter++}`;
    }

    const cleanContent = sanitizeArticleHtml(data.content);
    const readingTime = calculateReadingTime(cleanContent);

    const publishedAt =
      data.status === 'published'
        ? data.publishedAt
          ? new Date(data.publishedAt)
          : new Date()
        : undefined;

    const scheduledAt =
      data.status === 'scheduled' && data.scheduledAt ? new Date(data.scheduledAt) : undefined;

    const article = await Article.create({
      title: data.title,
      subtitle: data.subtitle,
      slug: finalSlug,
      shortDescription: data.shortDescription,
      content: cleanContent,
      featuredImage: data.featuredImage,
      featuredImageAlt: data.featuredImageAlt || data.title,
      featuredImageCaption: data.featuredImageCaption,
      featuredImageAttribution: data.featuredImageAttribution,
      galleryImages: data.galleryImages,
      category: data.category,
      subcategory: data.subcategory || null,
      tags: data.tags.map((t) => t.toLowerCase().trim()).filter(Boolean),
      keywords: data.keywords.map((k) => k.trim()).filter(Boolean),
      author: data.author || ctx.user.sub,
      status: data.status,
      language: data.language || 'hi',
      publishedAt,
      scheduledAt,
      isFeatured: data.isFeatured,
      isBreaking: data.isBreaking,
      isTrending: data.isTrending,
      isEditorsPick: data.isEditorsPick,
      readingTime,
      seoTitle: data.seoTitle || data.title,
      seoDescription: data.seoDescription || data.shortDescription,
      canonicalUrl: data.canonicalUrl,
      ogImage: data.ogImage || data.featuredImage,
      revisions: [
        {
          title: data.title,
          subtitle: data.subtitle,
          content: cleanContent,
          updatedBy: ctx.user.sub,
          updatedAt: new Date(),
          note: data.revisionNote || 'Initial creation',
        },
      ],
    });

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'ARTICLE_CREATED',
      resource: 'article',
      resourceId: String(article._id),
      details: `Created "${article.title}" (${article.status})`,
      headers: request.headers,
    });

    return jsonSuccess({ article }, 201);
  } catch (err) {
    console.error('[POST Article Error]', err);
    return jsonError('Failed to create article', 500);
  }
}
