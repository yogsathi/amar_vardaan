import type { Metadata } from 'next';
import Link from 'next/link';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { getOrCreateSettings } from '@/lib/settings';
import { LiveStreamPanel } from '@/components/public/LiveStreamPanel';
import { ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Live News & 24x7 Broadcast',
  description:
    'Watch Amar Vardan Live 24x7 news stream, breaking alerts, and join the live viewer discussion.',
};

export default async function BreakingNewsPage() {
  await connectDB();
  const [settings, breakingRaw, latestRaw] = await Promise.all([
    getOrCreateSettings(),
    Article.find({ status: 'published', isBreaking: true })
      .sort({ publishedAt: -1 })
      .limit(10)
      .select('title slug publishedAt category')
      .populate('category', 'name slug')
      .lean(),
    Article.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .limit(10)
      .select('title slug publishedAt category')
      .populate('category', 'name slug')
      .lean(),
  ]);

  const feedSource = breakingRaw.length > 0 ? breakingRaw : latestRaw;
  const breakingFeed = feedSource.map((a) => ({
    _id: String(a._id),
    title: a.title,
    slug: a.slug,
    publishedAt: a.publishedAt ? new Date(a.publishedAt).toISOString() : undefined,
    categoryName: (a.category as unknown as { name?: string })?.name || 'News',
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-5">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-500">
        <Link href="/" className="hover:text-[#c8102e]">
          News
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-neutral-700 font-medium">Live TV</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-neutral-900 font-semibold">
          {settings.liveBroadcast?.headline ||
            settings.headerSettings?.liveStreamTitle ||
            'Amar Vardan Live - 24x7'}
        </span>
      </nav>

      <LiveStreamPanel
        streamTitle={
          settings.liveBroadcast?.headline ||
          settings.headerSettings?.liveStreamTitle ||
          'Amar Vardan Live - 24x7'
        }
        streamUrl={
          settings.liveBroadcast?.streamUrl ||
          settings.headerSettings?.liveStreamUrl ||
          ''
        }
        isLive={settings.liveBroadcast?.isLive ?? true}
        reporterName={settings.liveBroadcast?.reporterName || ''}
        location={settings.liveBroadcast?.location || ''}
        tickerText={settings.liveBroadcast?.tickerText || ''}
        viewerCount={settings.liveBroadcast?.viewerCount || 0}
        breakingFeed={breakingFeed}
      />
    </div>
  );
}
