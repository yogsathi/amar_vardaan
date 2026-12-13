import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { EPaperEdition } from '@/models/EPaperEdition';
import { loadEPaperPdfBuffer } from '@/lib/epaperFile';
import { jsonSuccess, jsonError } from '@/lib/apiHelpers';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError('Invalid ePaper ID', 400);
    }

    await connectDB();
    const doc = await EPaperEdition.findById(id).lean();
    if (!doc) return jsonError('Edition not found', 404);

    const buffer = await loadEPaperPdfBuffer(doc);
    const pdfParseMod = await import('pdf-parse');
    const pdfParse = (pdfParseMod as unknown as { default?: (b: Buffer, opts?: unknown) => Promise<{ numpages: number; text: string }> }).default ||
      (pdfParseMod as unknown as (b: Buffer, opts?: unknown) => Promise<{ numpages: number; text: string }>);

    const pages: { pageNumber: number; title: string; paragraphs: string[] }[] = [];
    let pageCounter = 0;

    await pdfParse(buffer, {
      pagerender: async (pageData: { getTextContent: () => Promise<{ items: { str: string }[] }> }) => {
        pageCounter += 1;
        const textContent = await pageData.getTextContent();
        const rawText = textContent.items
          .map((item) => item.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();

        const chunks = rawText
          .split(/(?<=[।.!?])\s+/)
          .map((s) => s.trim())
          .filter(Boolean);

        const paragraphs: string[] = [];
        for (let i = 0; i < chunks.length; i += 3) {
          paragraphs.push(chunks.slice(i, i + 3).join(' '));
        }

        pages.push({
          pageNumber: pageCounter,
          title: chunks[0]?.slice(0, 110) || `Page ${pageCounter}`,
          paragraphs,
        });
        return rawText;
      },
    });

    return jsonSuccess({
      numPages: pages.length || doc.pageCount,
      pages,
    });
  } catch (err) {
    console.error('[Extract ePaper PDF Error]', err);
    return jsonError('Could not extract PDF text', 500);
  }
}
