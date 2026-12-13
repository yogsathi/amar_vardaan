import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { EPaperEdition } from '@/models/EPaperEdition';
import { loadEPaperPdfBuffer } from '@/lib/epaperFile';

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

    const buffer = await loadEPaperPdfBuffer(doc);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': disposition,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load PDF';
    console.error('[GET ePaper File Error]', err);
    return new NextResponse(msg, { status: 502 });
  }
}
