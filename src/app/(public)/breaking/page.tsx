import type { Metadata } from 'next';
import Link from 'next/link';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { GalleryItem } from '@/models/GalleryItem';
import { getOrCreateSettings } from '@/lib/settings';
import { ArticleCard } from '@/components/public/ArticleCard';
import { LiveStreamPanel } from '@/components/public/LiveStreamPanel';
import { ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Live News & Breaking Coverage',
  description:
    'Watch Amar Vardan Live 24x7 news stream, breaking alerts, and real-time dispatches.',
};

export default async function BreakingNewsPage() {
  await connectDB();
  const [settings, breakingRaw, latestRaw, videosRaw] = await Promise.all([
    getOrCreateSettings(),
    Article.find({ status: 'published', isBreaking: true })
      .sort({ publishedAt: -1 })
      .limit(12)
      .select('-content -revisions')
      .populate('category', 'name slug')
      .populate('author', 'name slug')
      .lean(),
    Article.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .limit(12)
      .select('-content -revisions')
      .populate('category', 'name slug')
      .populate('author', 'name slug')
      .lean(),
    GalleryItem.find({ type: 'video', isPublished: true })
      .sort({ publishedAt: -1 })
      .limit(6)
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

  const videos = videosRaw.map((v) => ({
    _id: String(v._id),
    title: v.title,
    thumbnailUrl: v.thumbnailUrl,
    mediaUrl: v.mediaUrl,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-10">
      {/* Breadcrumb matching Live TV screenshot */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-500">
        <Link href="/" className="hover:text-[#c8102e]">
          News
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-neutral-700 font-medium">Live TV</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-neutral-900 font-semibold">
          {settings.headerSettings?.liveStreamTitle || 'Amar Vardan Live - 24x7'}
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
        videos={videos}
      />

      {/* Developing Breaking Stories Grid */}
      <section className="border-t border-neutral-200 pt-8">
        <h2 className="mb-4 font-serif text-xl font-black uppercase text-neutral-950">
          Developing Breaking Dispatches
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {feedSource.slice(0, 8).map((art) => (
            <ArticleCard
              key={String(art._id)}
              article={{
                _id: String(art._id),
                title: art.title,
                slug: art.slug,
                shortDescription: art.shortDescription,
                featuredImage: art.featuredImage,
                featuredImageAlt: art.featuredImageAlt,
                publishedAt: art.publishedAt ? new Date(art.publishedAt).toISOString() : undefined,
                isBreaking: art.isBreaking,
                category: art.category as unknown as { name: string; slug: string } | null,
                author: art.author as unknown as { name: string; slug: string } | null,
              }}
              variant="grid"
            />
          ))}
        </div>
      </section>
    </div>
  );
}
