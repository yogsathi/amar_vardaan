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

  const articles = await Article.find({ status: 'published' })
    .sort({ publishedAt: -1 })
    .limit(50)
    .populate('category', 'name')
    .populate('author', 'name')
    .lean();

  const items = articles
    .map((a) => {
      const link = `${baseUrl}/news/${a.slug}`;
      const pubDate = new Date(a.publishedAt || a.createdAt).toUTCString();
      const catName = (a.category as { name?: string })?.name || 'News';
      const authorName = (a.author as { name?: string })?.name || 'Amar Vardan Desk';
      return `
    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(catName)}</category>
      <author>${escapeXml(authorName)}</author>
      <description>${escapeXml(a.shortDescription)}</description>
    </item>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Amar Vardan Magazine</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Independent Journalism, National Perspectives &amp; Editorial Depth</description>
    <language>en-in</language>
    <atom:link href="${escapeXml(`${baseUrl}/rss.xml`)}" rel="self" type="application/rss+xml"/>${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
