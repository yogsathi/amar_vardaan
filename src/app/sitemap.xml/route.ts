import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { Category } from '@/models/Category';
import { User } from '@/models/User';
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

  const [articles, categories, authors] = await Promise.all([
    Article.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .limit(1000)
      .select('slug updatedAt publishedAt')
      .lean(),
    Category.find({ isActive: true }).select('slug updatedAt').lean(),
    User.find({ isActive: true }).select('slug updatedAt').lean(),
  ]);

  const staticRoutes = [
    '',
    '/latest',
    '/breaking',
    '/photo-gallery',
    '/video-gallery',
    '/about',
    '/contact',
    '/advertise',
    '/editorial-policy',
    '/privacy-policy',
    '/terms',
    '/disclaimer',
    '/sitemap',
  ];

  const urls: string[] = [];

  for (const route of staticRoutes) {
    urls.push(`
  <url>
    <loc>${escapeXml(`${baseUrl}${route}`)}</loc>
    <changefreq>${route === '' || route === '/latest' ? 'hourly' : 'monthly'}</changefreq>
    <priority>${route === '' ? '1.0' : '0.7'}</priority>
  </url>`);
  }

  for (const cat of categories) {
    urls.push(`
  <url>
    <loc>${escapeXml(`${baseUrl}/category/${cat.slug}`)}</loc>
    <lastmod>${new Date(cat.updatedAt).toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`);
  }

  for (const author of authors) {
    urls.push(`
  <url>
    <loc>${escapeXml(`${baseUrl}/author/${author.slug}`)}</loc>
    <lastmod>${new Date(author.updatedAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`);
  }

  for (const article of articles) {
    urls.push(`
  <url>
    <loc>${escapeXml(`${baseUrl}/news/${article.slug}`)}</loc>
    <lastmod>${new Date(article.updatedAt || article.publishedAt || Date.now()).toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
