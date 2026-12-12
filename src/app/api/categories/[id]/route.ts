import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { Category } from '@/models/Category';
import { Article } from '@/models/Article';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { categorySchema } from '@/lib/validations';
import { sanitizeSlug } from '@/lib/sanitize';
import { logActivity } from '@/lib/audit';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'categories:manage');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Validation failed', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    const slug = sanitizeSlug(data.slug || data.name);
    const conflict = await Category.exists({ slug, _id: { $ne: id } });
    if (conflict) return jsonError('Another category already uses this slug', 409);

    const updated = await Category.findByIdAndUpdate(
      id,
      {
        ...data,
        slug,
        parent: data.parent || null,
      },
      { new: true }
    );
    if (!updated) return jsonError('Category not found', 404);

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'CATEGORY_UPDATED',
      resource: 'category',
      resourceId: id,
      details: `Updated category "${updated.name}"`,
      headers: request.headers,
    });

    return jsonSuccess({ category: updated });
  } catch (err) {
    console.error('[PUT Category Error]', err);
    return jsonError('Failed to update category', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireAuth(request, 'categories:manage');
  if (error || !ctx) return error!;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const articleCount = await Article.countDocuments({ category: id });
    if (articleCount > 0) {
      return jsonError(
        `Cannot delete category with ${articleCount} linked article(s). Reassign them first.`,
        409
      );
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) return jsonError('Category not found', 404);

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'CATEGORY_DELETED',
      resource: 'category',
      resourceId: id,
      details: `Deleted category "${deleted.name}"`,
      headers: request.headers,
      severity: 'warning',
    });

    return jsonSuccess({ deletedId: id });
  } catch (err) {
    console.error('[DELETE Category Error]', err);
    return jsonError('Failed to delete category', 500);
  }
}
