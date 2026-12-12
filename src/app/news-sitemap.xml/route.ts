import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const baseUrl = env.SITE_URL;
  await connectDB();

  const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
  let articles = await Article.find({
    status: 'published',
    publishedAt: { $gte: twoDaysAgo },
  })
    .sort({ publishedAt: -1 })
    .limit(500)
    .select('title slug publishedAt keywords tags')
    .lean();

  // Fallback to latest 50 published articles if none in last 48h
  if (articles.length === 0) {
    articles = await Article.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .limit(50)
      .select('title slug publishedAt keywords tags')
      .lean();
  }

  const items = articles
    .map((article) => {
      const pubDate = new Date(article.publishedAt || Date.now()).toISOString();
      const kw = [...(article.keywords || []), ...(article.tags || [])]
        .slice(0, 8)
        .join(', ');
      return `
  <url>
    <loc>${escapeXml(`${baseUrl}/news/${article.slug}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>Amar Vardan Magazine</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${escapeXml(article.title)}</news:title>${
        kw ? `\n      <news:keywords>${escapeXml(kw)}</news:keywords>` : ''
      }
    </news:news>
  </url>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${items}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
