import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import { connectDB } from '@/lib/db';
import { EPaperEdition } from '@/models/EPaperEdition';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { uploadPdfFile } from '@/lib/cloudinary';
import { escapeRegex } from '@/lib/sanitize';
import { logActivity } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const q = (searchParams.get('q') || '').trim();
    const status = searchParams.get('status');

    const query: Record<string, unknown> = {};
    if (scope !== 'admin') {
      query.isActive = true;
    } else {
      const { error } = await requireAuth(request, 'articles:read');
      if (error) return error;
      if (status === 'active') query.isActive = true;
      if (status === 'inactive') query.isActive = false;
    }

    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      query.$or = [{ title: rx }, { edition: rx }, { issueDate: rx }];
    }

    const editions = await EPaperEdition.find(query).sort({ issueDate: -1, createdAt: -1 }).lean();
    return jsonSuccess({ editions });
  } catch (err) {
    console.error('[GET ePaper Error]', err);
    return jsonError('Failed to fetch ePaper editions', 500);
  }
}

export async function POST(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'articles:publish');
  if (error || !ctx) return error!;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = String(formData.get('title') || '').trim();
    const edition = String(formData.get('edition') || 'Lucknow Main Edition').trim();
    const issueDate = String(formData.get('issueDate') || new Date().toISOString().slice(0, 10));
    const pageCount = Math.max(1, Number(formData.get('pageCount') || 4));

    if (!file || !title) {
      return jsonError('Title and PDF file are required', 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadPdfFile(buffer, file.type, file.name);

    const doc = await EPaperEdition.create({
      title,
      edition,
      issueDate,
      pdfUrl: uploaded.url,
      publicId: uploaded.publicId,
      pageCount,
      sizeBytes: uploaded.sizeBytes,
      isActive: true,
      uploadedBy: ctx.user.sub,
    });

    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'EPAPER_UPLOADED',
      resource: 'epaper',
      resourceId: String(doc._id),
      details: `Uploaded ePaper "${doc.title}" (${doc.issueDate})`,
      headers: request.headers,
    });

    return jsonSuccess({ edition: doc }, 201);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'PDF upload failed';
    return jsonError(message, 400);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, action, isActive } = body;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    await connectDB();
    if (action === 'view' || action === 'download') {
      const field = action === 'download' ? 'downloads' : 'views';
      await EPaperEdition.findByIdAndUpdate(id, { $inc: { [field]: 1 } });
      return jsonSuccess({ tracked: action });
    }

    const { error } = await requireAuth(request, 'articles:publish');
    if (error) return error;

    const updated = await EPaperEdition.findByIdAndUpdate(
      id,
      { isActive: Boolean(isActive) },
      { new: true }
    );
    return jsonSuccess({ edition: updated });
  } catch (err) {
    console.error('[PATCH ePaper Error]', err);
    return jsonError('Failed to update ePaper edition', 500);
  }
}

export async function DELETE(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'articles:delete');
  if (error || !ctx) return error!;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') || '';
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);

    const doc = await EPaperEdition.findById(id);
    if (!doc) return jsonError('Edition not found', 404);

    if (doc.publicId.startsWith('local/epaper/')) {
      const filename = doc.publicId.replace('local/epaper/', '');
      const safePath = path.join(process.cwd(), 'public', 'uploads', 'epaper', path.basename(filename));
      await fs.unlink(safePath).catch(() => {});
    }

    await doc.deleteOne();
    await logActivity({
      userId: ctx.user.sub,
      userEmail: ctx.user.email,
      action: 'EPAPER_DELETED',
      resource: 'epaper',
      resourceId: id,
      details: `Deleted ePaper "${doc.title}"`,
      headers: request.headers,
      severity: 'warning',
    });

    return jsonSuccess({ deletedId: id });
  } catch (err) {
    console.error('[DELETE ePaper Error]', err);
    return jsonError('Failed to delete ePaper edition', 500);
  }
}
