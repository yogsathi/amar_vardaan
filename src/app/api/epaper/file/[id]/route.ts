import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import { connectDB } from '@/lib/db';
import { EPaperEdition } from '@/models/EPaperEdition';
import { env } from '@/lib/env';
import { isCloudinaryConfigured } from '@/lib/cloudinary';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return new NextResponse('Invalid ePaper ID', { status: 400 });
    }

    await connectDB();
    const doc = await EPaperEdition.findById(id).lean();
    if (!doc) {
      return new NextResponse('ePaper edition not found', { status: 404 });
    }

    const download = new URL(request.url).searchParams.get('download') === '1';
    const disposition = download
      ? `attachment; filename="${doc.issueDate}-amar-vardan.pdf"`
      : `inline; filename="${doc.issueDate}-amar-vardan.pdf"`;

    if (doc.publicId.startsWith('local/epaper/')) {
      const filename = doc.publicId.replace('local/epaper/', '');
      const filePath = path.join(process.cwd(), 'public', 'uploads', 'epaper', path.basename(filename));
      const buffer = await fs.readFile(filePath);
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': disposition,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    // Remote / Cloudinary PDF: try direct URL first, then signed URL if Cloudinary restricts raw PDFs
    let pdfRes = await fetch(doc.pdfUrl);
    if (!pdfRes.ok && isCloudinaryConfigured()) {
      cloudinary.config({
        cloud_name: env.CLOUDINARY_CLOUD_NAME,
        api_key: env.CLOUDINARY_API_KEY,
        api_secret: env.CLOUDINARY_API_SECRET,
        secure: true,
      });
      const signedUrl = cloudinary.utils.private_download_url(doc.publicId, 'pdf', {
        resource_type: 'raw',
        type: 'upload',
      });
      pdfRes = await fetch(signedUrl);
    }

    if (!pdfRes.ok) {
      return new NextResponse(
        'PDF delivery blocked by Cloudinary security settings. Enable "Allow delivery of PDF and ZIP files" in Cloudinary Console -> Settings -> Security.',
        { status: 502 }
      );
    }

    const arrayBuffer = await pdfRes.arrayBuffer();
    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': disposition,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (err) {
    console.error('[GET ePaper File Error]', err);
    return new NextResponse('Failed to load PDF', { status: 500 });
  }
}
