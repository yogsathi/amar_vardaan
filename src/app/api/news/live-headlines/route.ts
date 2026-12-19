import { NextRequest } from 'next/server';
import { jsonSuccess } from '@/lib/apiHelpers';

interface LiveHeadline {
  title: string;
  url: string;
  source: string;
}

const cache = new Map<string, { ts: number; headlines: LiveHeadline[] }>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export async function GET(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get('lang') === 'en' ? 'en' : 'hi';
  const cached = cache.get(lang);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return jsonSuccess({ headlines: cached.headlines });
  }

  const rssUrl =
    lang === 'hi'
      ? 'https://news.google.com/rss?hl=hi&gl=IN&ceid=IN:hi'
      : 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(rssUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'AmarVardanMagazine/1.0' },
      next: { revalidate: 600 },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return jsonSuccess({ headlines: cached?.headlines || [] });
    }

    const xml = await res.text();
    const items: LiveHeadline[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match: RegExpExecArray | null;

    while ((match = itemRegex.exec(xml)) !== null && items.length < 10) {
      const block = match[1];
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
      const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);

      if (titleMatch && linkMatch) {
        const rawTitle = decodeXmlEntities(titleMatch[1]);
        const source = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : 'Live Wire';
        // Remove trailing " - Source" if present
        const cleanTitle = rawTitle.replace(new RegExp(`\\s*-\\s*${source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '').trim();
        if (cleanTitle) {
          items.push({
            title: cleanTitle,
            url: decodeXmlEntities(linkMatch[1]),
            source,
          });
        }
      }
    }

    cache.set(lang, { ts: Date.now(), headlines: items });
    return jsonSuccess({ headlines: items });
  } catch {
    return jsonSuccess({ headlines: cached?.headlines || [] });
  }
}
