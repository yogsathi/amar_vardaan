import { NextResponse } from 'next/server';
import { getOrCreateSettings } from '@/lib/settings';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = await getOrCreateSettings();
  const baseUrl = env.SITE_URL;
  const defaultRobots = `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\nSitemap: ${baseUrl}/news-sitemap.xml`;

  const content = settings?.seoDefaults?.robotsTxt
    ? settings.seoDefaults.robotsTxt
        .replace('Sitemap: /sitemap.xml', `Sitemap: ${baseUrl}/sitemap.xml`)
        .replace('Sitemap: /news-sitemap.xml', `Sitemap: ${baseUrl}/news-sitemap.xml`)
    : defaultRobots;

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
