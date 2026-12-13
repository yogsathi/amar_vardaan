import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { EPaperEdition } from '@/models/EPaperEdition';
import { formatDate } from '@/lib/utils';
import {
  EPaperReader,
  type EPaperArticle,
  type EPaperPdfEdition,
} from '@/components/public/EPaperReader';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ePaper — Print View & Digital View',
  description:
    'Read Amar Vardan Magazine in both Print Broadsheet PDF View and Digital View across all news sections.',
};

export default async function EPaperPage() {
  await connectDB();
  const [docs, pdfDocs] = await Promise.all([
    Article.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .limit(16)
      .select('title subtitle slug shortDescription featuredImage publishedAt category author')
      .populate('category', 'name slug')
      .populate('author', 'name')
      .lean(),
    EPaperEdition.find({ isActive: true }).sort({ issueDate: -1, createdAt: -1 }).limit(30).lean(),
  ]);

  const articles: EPaperArticle[] = docs.map((art) => {
    const cat = art.category as unknown as { name?: string; slug?: string } | null;
    const author = art.author as unknown as { name?: string } | null;
    return {
      _id: String(art._id),
      title: art.title,
      subtitle: art.subtitle || '',
      slug: art.slug,
      shortDescription: art.shortDescription,
      featuredImage: art.featuredImage || '',
      publishedAt: art.publishedAt ? new Date(art.publishedAt).toISOString() : undefined,
      categoryName: cat?.name || 'News',
      categorySlug: cat?.slug || 'national',
      authorName: author?.name || 'Amar Vardan Desk',
    };
  });

  const pdfEditions: EPaperPdfEdition[] = pdfDocs.map((p) => ({
    _id: String(p._id),
    title: p.title,
    edition: p.edition,
    issueDate: p.issueDate,
    pdfUrl: p.pdfUrl,
    pageCount: p.pageCount,
  }));

  const todayLabel = formatDate(new Date());

  return <EPaperReader articles={articles} pdfEditions={pdfEditions} todayLabel={todayLabel} />;
}
