import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { Category } from '@/models/Category';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { categorySchema } from '@/lib/validations';
import { sanitizeSlug } from '@/lib/sanitize';
import { logActivity } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const query = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(query)
      .sort({ order: 1, name: 1 })
      .populate('parent', 'name slug')
      .lean();

    return jsonSuccess({ categories });
  } catch (err) {
    console.error('[GET Categories Error]', err);
    return jsonError('Failed to load categories', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'categories:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Validation failed', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    const slug = sanitizeSlug(data.slug || data.name);
    if (!slug) return jsonError('Invalid category slug', 400);

    const exists = await Category.exists({ slug });
    if (exists) return jsonError('Category with this slug already exists', 409);

    const category = await Category.create({
      ...data,
      slug,
      parent: data.parent || null,
      seoTitle: data.seoTitle || data.name,
      seoDescription: data.seoDescription || data.description,
    });

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'CATEGORY_CREATED',
      resource: 'category',
      resourceId: String(category._id),
      details: `Created category "${category.name}"`,
      headers: request.headers,
    });

    return jsonSuccess({ category }, 201);
  } catch (err) {
    console.error('[POST Category Error]', err);
    return jsonError('Failed to create category', 500);
  }
}
