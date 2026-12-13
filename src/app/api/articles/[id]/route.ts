import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { articleSchema } from '@/lib/validations';
import { sanitizeArticleHtml, sanitizeSlug } from '@/lib/sanitize';
import { calculateReadingTime } from '@/lib/utils';
import { hasPermission } from '@/lib/rbac';
import { logActivity } from '@/lib/audit';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;

    const filter = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const article = await Article.findOne(filter)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('author', 'name slug bio avatar socialLinks')
      .populate('revisions.updatedBy', 'name email')
      .lean();

    if (!article) {
      return jsonError('Article not found', 404);
    }

    // If not published, require authentication
    if (article.status !== 'published') {
      const { error } = await requireAuth(request, 'articles:read');
      if (error) return jsonError('Article not found', 404);
    }

    return jsonSuccess({ article });
  } catch (err) {
    console.error('[GET Article Error]', err);
    return jsonError('Failed to fetch article', 500);
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'articles:edit_own');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError('Invalid article ID', 400);
    }

    const existing = await Article.findById(id);
    if (!existing) {
      return jsonError('Article not found', 404);
    }

    const canEditAny = hasPermission(ctx.user.role, 'articles:edit_any');
    if (!canEditAny && String(existing.author) !== ctx.user.sub) {
      return jsonError('Forbidden: you can only edit your own articles', 403);
    }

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
      return jsonError('Forbidden: insufficient permissions to publish or schedule', 403);
    }

    let finalSlug = sanitizeSlug(data.slug || existing.slug);
    if (finalSlug && finalSlug !== existing.slug) {
      const conflict = await Article.exists({ slug: finalSlug, _id: { $ne: existing._id } });
      if (conflict) {
        finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
      }
    }

    const cleanContent = sanitizeArticleHtml(data.content);
    const readingTime = calculateReadingTime(cleanContent);

    existing.title = data.title;
    existing.subtitle = data.subtitle;
    existing.slug = finalSlug || existing.slug;
    existing.shortDescription = data.shortDescription;
    existing.content = cleanContent;
    existing.featuredImage = data.featuredImage;
    existing.featuredImageAlt = data.featuredImageAlt || data.title;
    existing.featuredImageCaption = data.featuredImageCaption;
    existing.featuredImageAttribution = data.featuredImageAttribution;
    existing.galleryImages = data.galleryImages;
    existing.category = new mongoose.Types.ObjectId(data.category);
    existing.subcategory = data.subcategory
      ? new mongoose.Types.ObjectId(data.subcategory)
      : null;
    existing.tags = data.tags.map((t) => t.toLowerCase().trim()).filter(Boolean);
    existing.keywords = data.keywords.map((k) => k.trim()).filter(Boolean);
    if (data.author && canEditAny) {
      existing.author = new mongoose.Types.ObjectId(data.author);
    }
    existing.status = data.status;
    existing.language = data.language || existing.language || 'hi';
    if (data.status === 'published' && !existing.publishedAt) {
      existing.publishedAt = data.publishedAt ? new Date(data.publishedAt) : new Date();
    } else if (data.publishedAt) {
      existing.publishedAt = new Date(data.publishedAt);
    }
    existing.scheduledAt =
      data.status === 'scheduled' && data.scheduledAt ? new Date(data.scheduledAt) : undefined;
    existing.isFeatured = data.isFeatured;
    existing.isBreaking = data.isBreaking;
    existing.isTrending = data.isTrending;
    existing.isEditorsPick = data.isEditorsPick;
    existing.readingTime = readingTime;
    existing.seoTitle = data.seoTitle || data.title;
    existing.seoDescription = data.seoDescription || data.shortDescription;
    existing.canonicalUrl = data.canonicalUrl;
    existing.ogImage = data.ogImage || data.featuredImage;

    existing.revisions.push({
      title: data.title,
      subtitle: data.subtitle,
      content: cleanContent,
      updatedBy: new mongoose.Types.ObjectId(ctx.user.sub),
      updatedAt: new Date(),
      note: data.revisionNote || 'Updated article',
    });

    if (existing.revisions.length > 20) {
      existing.revisions = existing.revisions.slice(-20);
    }

    await existing.save();

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'ARTICLE_UPDATED',
      resource: 'article',
      resourceId: String(existing._id),
      details: `Updated "${existing.title}" (${existing.status})`,
      headers: request.headers,
    });

    return jsonSuccess({ article: existing });
  } catch (err) {
    console.error('[PUT Article Error]', err);
    return jsonError('Failed to update article', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'articles:delete');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError('Invalid article ID', 400);
    }

    const deleted = await Article.findByIdAndDelete(id);
    if (!deleted) {
      return jsonError('Article not found', 404);
    }

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'ARTICLE_DELETED',
      resource: 'article',
      resourceId: id,
      details: `Deleted "${deleted.title}"`,
      headers: request.headers,
      severity: 'warning',
    });

    return jsonSuccess({ deletedId: id });
  } catch (err) {
    console.error('[DELETE Article Error]', err);
    return jsonError('Failed to delete article', 500);
  }
}
