import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { LiveBlog } from '@/models/LiveBlog';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { sanitizeSlug, stripAllHtml, escapeRegex } from '@/lib/sanitize';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();
    const slug = searchParams.get('slug');

    if (slug) {
      const blog = await LiveBlog.findOne({ slug })
        .populate('category', 'name slug')
        .populate('updates.postedBy', 'name')
        .lean();
      if (!blog) return jsonError('Live blog not found', 404);
      return jsonSuccess({ blog });
    }

    const query: Record<string, unknown> = {};
    if (q) {
      query.title = new RegExp(escapeRegex(q), 'i');
    }

    const blogs = await LiveBlog.find(query)
      .sort({ status: 1, updatedAt: -1 })
      .populate('category', 'name slug')
      .lean();

    return jsonSuccess({ blogs });
  } catch (err) {
    console.error('[GET LiveBlogs Error]', err);
    return jsonError('Failed to load live blogs', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'articles:publish');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    if (!body.title) return jsonError('Live blog title is required', 400);

    const baseSlug = sanitizeSlug(body.title) || `live-${Date.now()}`;
    let slug = baseSlug;
    let i = 1;
    while (await LiveBlog.exists({ slug })) {
      slug = `${baseSlug}-${i++}`;
    }

    const blog = await LiveBlog.create({
      title: stripAllHtml(body.title),
      slug,
      summary: stripAllHtml(body.summary || ''),
      coverImage: String(body.coverImage || ''),
      category: body.category || null,
      status: body.status === 'concluded' ? 'concluded' : 'live',
      updates: [],
      createdBy: ctx.user.sub,
    });

    return jsonSuccess({ blog }, 201);
  } catch (err) {
    console.error('[POST LiveBlog Error]', err);
    return jsonError('Failed to create live blog', 500);
  }
}

export async function PUT(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'articles:publish');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const { id, action, updateTitle, updateContent, imageUrl, isKeyEvent, status } = body;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const blog = await LiveBlog.findById(id);
    if (!blog) return jsonError('Live blog not found', 404);

    if (action === 'add_update') {
      if (!updateContent) return jsonError('Update content is required', 400);
      blog.updates.unshift({
        title: stripAllHtml(updateTitle || ''),
        content: stripAllHtml(updateContent),
        imageUrl: String(imageUrl || ''),
        isKeyEvent: Boolean(isKeyEvent),
        postedBy: new mongoose.Types.ObjectId(ctx.user.sub),
        postedAt: new Date(),
      });
      await blog.save();
      return jsonSuccess({ blog });
    }

    if (status && ['live', 'concluded'].includes(status)) {
      blog.status = status;
      await blog.save();
    }

    return jsonSuccess({ blog });
  } catch (err) {
    console.error('[PUT LiveBlog Error]', err);
    return jsonError('Failed to update live blog', 500);
  }
}

export async function DELETE(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'articles:delete');
  if (error || !ctx) return error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);
  await LiveBlog.findByIdAndDelete(id);
  return jsonSuccess({ deletedId: id });
}
