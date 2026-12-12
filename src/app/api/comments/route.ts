import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { Comment } from '@/models/Comment';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { commentSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { stripAllHtml } from '@/lib/sanitize';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const articleId = searchParams.get('articleId');
    const scope = searchParams.get('scope');

    if (scope === 'admin') {
      const { error } = await requireAuth(request, 'comments:moderate');
      if (error) return error;
      const comments = await Comment.find()
        .sort({ createdAt: -1 })
        .populate('article', 'title slug')
        .lean();
      return jsonSuccess({ comments });
    }

    if (!articleId) return jsonError('articleId is required', 400);
    const comments = await Comment.find({ article: articleId, status: 'approved' })
      .sort({ createdAt: -1 })
      .select('authorName content createdAt')
      .lean();

    return jsonSuccess({ comments });
  } catch (err) {
    console.error('[GET Comments Error]', err);
    return jsonError('Failed to load comments', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`comment:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) return jsonError('Too many comments. Please wait.', 429);

    const body = await request.json();
    const parsed = commentSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Validation failed', 400, parsed.error.flatten());
    }

    await connectDB();
    const comment = await Comment.create({
      article: parsed.data.articleId,
      authorName: stripAllHtml(parsed.data.authorName),
      authorEmail: parsed.data.authorEmail.toLowerCase(),
      content: stripAllHtml(parsed.data.content),
      status: 'pending',
      ipAddress: ip,
    });

    return jsonSuccess(
      {
        comment: { _id: comment._id, status: comment.status },
        message: 'Comment submitted and awaiting editorial moderation.',
      },
      201
    );
  } catch (err) {
    console.error('[POST Comment Error]', err);
    return jsonError('Failed to submit comment', 500);
  }
}
