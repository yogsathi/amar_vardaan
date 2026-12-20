import Link from 'next/link';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { Category } from '@/models/Category';
import { GalleryItem } from '@/models/GalleryItem';
import { getOrCreateSettings } from '@/lib/settings';
import type { IHomepageBlock } from '@/models/SiteSettings';
import { ArticleCard, type ArticleCardData } from '@/components/public/ArticleCard';
import { AdSlot } from '@/components/public/AdSlot';
import { AudioBriefingPlayer } from '@/components/public/AudioBriefingPlayer';
import { HomepagePoll } from '@/components/public/HomepagePoll';
import { CenterVideoShowcase } from '@/components/public/CenterVideoShowcase';
import { FeedArticleCard } from '@/components/public/FeedArticleCard';
import { T, CatName } from '@/components/public/TranslatedText';
import { env } from '@/lib/env';
import { ensureSeedData } from '@/lib/seedData';
import { ArrowRight, ChevronRight, Flame, Camera, PlayCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getOrCreateSettings();
  return {
    title:
      settings?.seoDefaults?.defaultTitle ||
      'Amar Vardan Magazine | Latest News, National Affairs & Editorial',
    description:
      settings?.seoDefaults?.defaultDescription ||
      'Read breaking news, national and international headlines, politics, business, technology, sports, and in-depth editorial stories on Amar Vardan Magazine.',
    alternates: { canonical: env.SITE_URL },
    openGraph: {
      title: settings?.seoDefaults?.defaultTitle || 'Amar Vardan Magazine',
      description: settings?.seoDefaults?.defaultDescription || '',
      url: env.SITE_URL,
      siteName: 'Amar Vardan Magazine',
      type: 'website',
    },
  };
}

function serializeArticles(docs: unknown[]): ArticleCardData[] {
  return (docs as Record<string, unknown>[]).map((doc) => ({
    _id: String(doc._id),
    title: String(doc.title || ''),
    subtitle: String(doc.subtitle || ''),
    slug: String(doc.slug || ''),
    shortDescription: String(doc.shortDescription || ''),
    featuredImage: String(doc.featuredImage || ''),
    featuredImageAlt: String(doc.featuredImageAlt || ''),
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt as string).toISOString() : undefined,
    readingTime: Number(doc.readingTime || 1),
    isBreaking: Boolean(doc.isBreaking),
    category: doc.category
      ? {
          name: String((doc.category as Record<string, unknown>).name || ''),
          slug: String((doc.category as Record<string, unknown>).slug || ''),
        }
      : null,
    author: doc.author
      ? {
          name: String((doc.author as Record<string, unknown>).name || ''),
          slug: String((doc.author as Record<string, unknown>).slug || ''),
        }
      : null,
  }));
}

function BroadsheetDivider() {
  return <div className="my-8 h-1 border-y border-neutral-300" aria-hidden="true" />;
}

export default async function HomePage() {
  let settings;
  let lang: 'hi' | 'en' = 'hi';
  let followedSlugs: string[] = [];
  try {
    await connectDB();
    const cookieStore = await cookies();
    lang = cookieStore.get('av_lang')?.value === 'en' ? 'en' : 'hi';
    const rawFollows = decodeURIComponent(cookieStore.get('av_followed_cats')?.value || '');
    followedSlugs = rawFollows
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const hiCount = await Article.countDocuments({ language: 'hi' });
    if (hiCount === 0) {
      await ensureSeedData().catch((e) => console.warn('[Seed Warning]', e));
    }
    settings = await getOrCreateSettings();
  } catch (err) {
    console.error('[HomePage DB Error]', err);
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-black text-neutral-950">
          Amar Vardan Magazine
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          Database connection is not configured yet. Please set <code>MONGODB_URI</code> in your
          environment variables and allow network access from Vercel in MongoDB Atlas.
        </p>
      </div>
    );
  }

  const sections = [...(settings?.homepageSections || [])]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const hasLangArticles = (await Article.countDocuments({ status: 'published', language: lang })) > 0;
  const baseFilter = {
    status: 'published',
    publishedAt: { $lte: new Date() },
    ...(hasLangArticles ? { language: lang } : {}),
  };

  const [featuredRaw, breakingRaw, trendingRaw, latestRaw, editorsRaw, photosRaw, videosRaw] =
    await Promise.all([
      Article.find({ ...baseFilter, isFeatured: true })
        .sort({ publishedAt: -1 })
        .limit(5)
        .select('-content -revisions')
        .populate('category', 'name slug')
        .populate('author', 'name slug')
        .lean(),
      Article.find({ ...baseFilter, isBreaking: true })
        .sort({ publishedAt: -1 })
        .limit(6)
        .select('-content -revisions')
        .populate('category', 'name slug')
        .populate('author', 'name slug')
        .lean(),
      Article.find({ ...baseFilter })
        .sort({ isTrending: -1, views: -1, publishedAt: -1 })
        .limit(8)
        .select('-content -revisions')
        .populate('category', 'name slug')
        .populate('author', 'name slug')
        .lean(),
      Article.find(baseFilter)
        .sort({ isLatest: -1, publishedAt: -1 })
        .limit(18)
        .select('-content -revisions')
        .populate('category', 'name slug')
        .populate('author', 'name slug')
        .lean(),
      Article.find({ ...baseFilter, isEditorsPick: true })
        .sort({ publishedAt: -1 })
        .limit(6)
        .select('-content -revisions')
        .populate('category', 'name slug')
        .populate('author', 'name slug')
        .lean(),
      GalleryItem.find({ type: 'photo', isPublished: true })
        .sort({ publishedAt: -1 })
        .limit(4)
        .lean(),
      GalleryItem.find({ type: 'video', isPublished: true })
        .sort({ publishedAt: -1 })
        .limit(12)
        .lean(),
    ]);

  const featured = serializeArticles(featuredRaw.length ? featuredRaw : latestRaw.slice(0, 5));
  const breaking = serializeArticles(breakingRaw);
  const trending = serializeArticles(trendingRaw);
  const latest = serializeArticles(latestRaw);
  const editors = serializeArticles(editorsRaw);

  // Collect trending tags for "Trending News" & "In Focus" strips
  const allTags = Array.from(
    new Set(
      (latestRaw as { tags?: string[] }[])
        .flatMap((a) => a.tags || [])
        .map((t) => t.trim())
        .filter(Boolean)
    )
  ).slice(0, 10);

  // Preload category-based sections
  const categorySlugs = Array.from(
    new Set(
      sections
        .filter((s) => s.type === 'category_grid' && s.categorySlug)
        .map((s) => s.categorySlug)
    )
  );
  const categoryDocs = await Category.find({ slug: { $in: categorySlugs } })
    .select('_id slug name')
    .lean();
  const catMap = new Map(categoryDocs.map((c) => [c.slug, c]));

  const categoryArticlesMap = new Map<string, ArticleCardData[]>();
  await Promise.all(
    sections
      .filter((s) => s.type === 'category_grid' && s.categorySlug)
      .map(async (s) => {
        const cat = catMap.get(s.categorySlug);
        if (!cat) return;
        const docs = await Article.find({ ...baseFilter, category: cat._id })
          .sort({ publishedAt: -1 })
          .limit(s.limit || 4)
          .select('-content -revisions')
          .populate('category', 'name slug')
          .populate('author', 'name slug')
          .lean();
        categoryArticlesMap.set(s.id, serializeArticles(docs));
      })
  );

  // Group consecutive category_grid sections for 3-column showcase
  const categoryGridSections = sections.filter(
    (s) => s.type === 'category_grid' && (categoryArticlesMap.get(s.id)?.length || 0) > 0
  );

  // Admin-configurable 4-Block Wireframe & Big Breaking Ticker
  const blocksCfg = {
    showTopAd: settings?.homepageBlocks?.showTopAd ?? true,
    showBigBreaking: settings?.homepageBlocks?.showBigBreaking ?? true,
    bigBreakingHeading: settings?.homepageBlocks?.bigBreakingHeading || 'अहम खबरें',
    bigBreakingBadge: settings?.homepageBlocks?.bigBreakingBadge || 'BIG BREAKING',
    topLeft: settings?.homepageBlocks?.topLeft || {
      enabled: true,
      title: 'बड़ी खबरें',
      source: 'featured' as const,
      categorySlug: '',
      limit: 5,
    },
    topRight: settings?.homepageBlocks?.topRight || {
      enabled: true,
      title: 'ताज़ा खबरें',
      source: 'latest' as const,
      categorySlug: '',
      limit: 5,
    },
    bottomLeft: settings?.homepageBlocks?.bottomLeft || {
      enabled: true,
      title: 'देश-विदेश',
      source: 'desh_videsh' as const,
      categorySlug: 'national',
      limit: 5,
    },
    bottomRight: settings?.homepageBlocks?.bottomRight || {
      enabled: true,
      title: 'ट्रेंडिंग / ब्रेकिंग',
      source: 'trending' as const,
      categorySlug: '',
      limit: 5,
    },
  };

  // Preload desh_videsh (national + international) and any custom block category slugs
  const customBlockSlugs = [
    blocksCfg.topLeft,
    blocksCfg.topRight,
    blocksCfg.bottomLeft,
    blocksCfg.bottomRight,
  ]
    .filter((b) => b.enabled && b.source === 'category' && b.categorySlug)
    .map((b) => b.categorySlug);

  const extraCatDocs = await Category.find({
    slug: { $in: Array.from(new Set(['national', 'international', ...customBlockSlugs])) },
  })
    .select('_id slug')
    .lean();
  const extraCatIdBySlug = new Map(extraCatDocs.map((c) => [c.slug, c._id]));

  const deshVideshIds = ['national', 'international']
    .map((s) => extraCatIdBySlug.get(s))
    .filter(Boolean);

  const deshVideshFilter =
    deshVideshIds.length > 0
      ? { $or: [{ isDeshVidesh: true }, { category: { $in: deshVideshIds } }] }
      : { isDeshVidesh: true };

  const deshVideshRaw = await Article.find({ ...baseFilter, ...deshVideshFilter })
    .sort({ isDeshVidesh: -1, publishedAt: -1 })
    .limit(8)
    .select('-content -revisions')
    .populate('category', 'name slug')
    .populate('author', 'name slug')
    .lean();
  const deshVideshArticles = serializeArticles(deshVideshRaw);

  const customBlockMap = new Map<string, ArticleCardData[]>();
  await Promise.all(
    customBlockSlugs.map(async (slug) => {
      if (customBlockMap.has(slug)) return;
      const cid = extraCatIdBySlug.get(slug);
      if (!cid) return;
      const docs = await Article.find({ ...baseFilter, category: cid })
        .sort({ publishedAt: -1 })
        .limit(8)
        .select('-content -revisions')
        .populate('category', 'name slug')
        .populate('author', 'name slug')
        .lean();
      customBlockMap.set(slug, serializeArticles(docs));
    })
  );

  const fillToLimit = (primary: ArticleCardData[], limit: number): ArticleCardData[] => {
    const seen = new Set(primary.map((a) => a._id));
    const filled = [...primary];
    for (const art of latest) {
      if (filled.length >= limit) break;
      if (!seen.has(art._id)) {
        seen.add(art._id);
        filled.push(art);
      }
    }
    return filled.slice(0, limit);
  };

  const resolveBlockArticles = (blk: IHomepageBlock): { items: ArticleCardData[]; href: string } => {
    const limit = blk.limit || 5;
    switch (blk.source) {
      case 'featured':
        return { items: fillToLimit(featured, limit), href: '/latest' };
      case 'breaking':
        return { items: fillToLimit(breaking, limit), href: '/breaking' };
      case 'trending':
        return { items: fillToLimit(trending, limit), href: '/latest' };
      case 'desh_videsh':
        return { items: fillToLimit(deshVideshArticles, limit), href: '/category/national' };
      case 'category':
        return {
          items: fillToLimit(customBlockMap.get(blk.categorySlug) || [], limit),
          href: blk.categorySlug ? `/category/${blk.categorySlug}` : '/latest',
        };
      case 'latest':
      default:
        return { items: latest.slice(0, limit), href: '/latest' };
    }
  };

  const tickerItems = breaking.length > 0 ? breaking : latest.slice(0, 5);

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: settings?.siteName || 'Amar Vardan Magazine',
    url: env.SITE_URL,
    email: settings?.contact?.email || 'amarvardanmagazine@gmail.com',
    telephone: settings?.contact?.phone || '0522-3158258',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Bahadur House, Gangotri Dham Colony, Neelmatha',
      addressLocality: 'Lucknow',
      addressRegion: 'Uttar Pradesh',
      addressCountry: 'IN',
    },
  };

  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings?.siteName || 'Amar Vardan Magazine',
    url: env.SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${env.SITE_URL}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  // Hero column slices
  const lead = featured[0] || latest[0];
  const leftTop = latest.find((a) => a._id !== lead?._id) || featured[1];
  const leftBriefs = latest
    .filter((a) => a._id !== lead?._id && a._id !== leftTop?._id)
    .slice(0, 4);
  const leftExtraBriefs = latest
    .filter(
      (a) =>
        a._id !== lead?._id &&
        a._id !== leftTop?._id &&
        !leftBriefs.some((b) => b._id === a._id)
    )
    .slice(0, 3);
  const centerFeedBase = latest
    .filter(
      (a) =>
        a._id !== lead?._id &&
        a._id !== leftTop?._id &&
        !leftBriefs.some((b) => b._id === a._id)
    )
    .slice(0, 8);

  const centerFeed =
    followedSlugs.length > 0
      ? [
          ...latest.filter((a) => a.category && followedSlugs.includes(a.category.slug)),
          ...centerFeedBase.filter((a) => !a.category || !followedSlugs.includes(a.category.slug)),
        ].slice(0, 6)
      : centerFeedBase.slice(0, 5);
  const centerBottomFeed = trending.slice(0, 3);

  const leadImg =
    lead?.featuredImage ||
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';

  const heroSection = sections.find((s) => s.type === 'featured_hero');

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-5">
        {/* 0A. TOP ADVERTISEMENT BANNER (Wireframe Top) */}
        {blocksCfg.showTopAd && (
          <section aria-label="Top Advertisement" className="mb-5">
            <span className="mb-1 block text-center text-[10px] uppercase tracking-wider text-neutral-400">
              <T k="advertisement" />
            </span>
            <AdSlot placement="homepage_banner" />
            <div className="mt-1 rounded border border-dashed border-neutral-300 bg-neutral-100/80 py-3 px-4 flex flex-wrap items-center justify-center gap-3 text-center">
              <span className="text-xs font-semibold text-neutral-600">
                <T k="advertiseWithUs" />
              </span>
              <Link
                href="/contact?subject=%E0%A4%B5%E0%A4%BF%E0%A4%9C%E0%A5%8D%E0%A4%9E%E0%A4%BE%E0%A4%AA%E0%A4%A8%20%E0%A4%95%E0%A5%87%20%E0%A4%B2%E0%A4%BF%E0%A4%8F%20%E0%A4%B8%E0%A4%82%E0%A4%AA%E0%A4%B0%E0%A5%8D%E0%A4%95"
                className="rounded bg-[#c8102e] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#9e0c24]"
              >
                <T k="advertise" />
              </Link>
            </div>
          </section>
        )}

        {/* 0C. 4-BLOCK EDITORIAL GRID (2 Columns on Mobile & Desktop, Amar Ujala Card Style) */}
        <section aria-label="Featured 4-Block News Grid" className="mb-8">
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {(
              [
                { key: 'topLeft', cfg: blocksCfg.topLeft, tint: 'bg-sky-50/70' },
                { key: 'topRight', cfg: blocksCfg.topRight, tint: 'bg-amber-50/50' },
                { key: 'bottomLeft', cfg: blocksCfg.bottomLeft, tint: 'bg-sky-50/70' },
                { key: 'bottomRight', cfg: blocksCfg.bottomRight, tint: 'bg-amber-50/50' },
              ] as const
            )
              .filter(({ cfg }) => cfg.enabled)
              .map(({ key, cfg, tint }) => {
                const { items, href } = resolveBlockArticles(cfg);
                return (
                  <div
                    key={key}
                    className="min-w-0 md:rounded-lg md:border md:border-neutral-200 md:bg-white md:p-4 md:shadow-2xs"
                  >
                    <div className="mb-3 flex items-end justify-between gap-1 md:border-b-2 md:border-neutral-900 md:pb-2">
                      <h2 className="text-sm sm:text-lg font-extrabold text-neutral-950 border-b-[3px] border-[#c8102e] pb-1 md:border-b-0 md:pb-0 leading-tight flex items-center gap-2">
                        <span className="hidden md:inline-block h-4 w-1 bg-[#c8102e] rounded-full" />
                        <Link href={href} className="hover:text-[#c8102e]">
                          {cfg.title}
                        </Link>
                      </h2>
                      <Link
                        href={href}
                        className="hidden sm:inline-flex items-center gap-0.5 text-xs font-bold text-[#c8102e] hover:underline shrink-0"
                      >
                        <T k="viewAll" /> <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="space-y-3 md:space-y-0 md:divide-y md:divide-neutral-200">
                      {items.map((art) => (
                        <article
                          key={`${key}-${art._id}`}
                          className={`overflow-hidden rounded-lg border border-neutral-200/80 ${tint} group shadow-2xs flex flex-col md:rounded-none md:border-0 md:bg-transparent md:shadow-none md:py-2.5 md:first:pt-1 md:last:pb-1 md:flex-row-reverse md:items-center md:justify-between md:gap-3`}
                        >
                          {art.featuredImage && (
                            <Link
                              href={`/news/${art.slug}`}
                              className="block w-full aspect-[16/10] overflow-hidden bg-neutral-100 md:w-24 md:h-16 md:shrink-0 md:rounded"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={art.featuredImage}
                                alt={art.featuredImageAlt || art.title}
                                loading="lazy"
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </Link>
                          )}
                          <div className="p-2.5 sm:p-3 md:p-0 md:min-w-0 md:flex-1">
                            {art.category && (
                              <Link
                                href={`/category/${art.category.slug}`}
                                className="block text-[10px] sm:text-[11px] font-medium md:font-bold text-neutral-500 md:text-[#c8102e] mb-1 md:mb-0.5 truncate"
                              >
                                <CatName name={art.category.name} slug={art.category.slug} />
                              </Link>
                            )}
                            <h3 className="text-xs sm:text-sm font-bold md:font-semibold leading-snug text-neutral-900 group-hover:text-[#c8102e] line-clamp-3 min-h-[3.6em] md:min-h-0 md:line-clamp-2">
                              <Link href={`/news/${art.slug}`}>
                                {art.category && (
                                  <span className="text-[#c8102e] md:hidden">
                                    <CatName name={art.category.name} slug={art.category.slug} />:{' '}
                                  </span>
                                )}
                                {art.title}
                              </Link>
                            </h3>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </section>

        {/* 1. BROADSHEET 3-COLUMN HERO + FEED */}
        {heroSection && (
          lead ? (
            <section aria-label="Featured Stories">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                {/* LEFT COLUMN: ताज़ा खबरें (Latest News List) + Brand Box (Sticky on scroll) */}
                <div className="lg:col-span-3 order-2 lg:order-1 space-y-5 lg:sticky lg:top-14">
                  <div className="rounded-lg border border-neutral-200 bg-white p-4 shadow-2xs">
                    <h2 className="mb-3 border-b border-neutral-200 pb-2 text-base font-extrabold text-neutral-950">
                      {lang === 'hi' ? 'ताज़ा खबरें' : 'Latest News'}
                    </h2>
                    <div className="divide-y divide-neutral-100">
                      {latest.slice(0, 8).map((brief) => (
                        <article key={`left-taaza-${brief._id}`} className="py-2.5 first:pt-0 last:pb-0 group">
                          <h3 className="text-[13px] font-semibold leading-snug text-neutral-900 group-hover:text-[#c8102e]">
                            <Link href={`/news/${brief.slug}`}>
                              {brief.category && (
                                <span className="text-[#c8102e]">
                                  <CatName name={brief.category.name} slug={brief.category.slug} />:{' '}
                                </span>
                              )}
                              {brief.title}
                            </Link>
                          </h3>
                          {brief.publishedAt && (
                            <span className="mt-1 block text-[10px] text-neutral-400">
                              {new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                                day: 'numeric',
                                month: 'short',
                              }).format(new Date(brief.publishedAt))}
                            </span>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>

                  {/* Left Sidebar Ad Slot (Admin Manageable) */}
                  <AdSlot placement="left_sidebar" />

                  {/* Brand Editorial Box */}
                  <div className="rounded-lg border border-neutral-200 bg-white p-4 text-center shadow-2xs">
                    <p className="font-serif text-lg font-black text-[#c8102e]">
                      {settings?.siteName || 'अमर वरदान'}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-neutral-500">
                      • निष्पक्ष • निर्भीक • निरंतर
                    </p>
                    <div className="mt-3 flex flex-col gap-2">
                      <Link
                        href="/epaper"
                        className="rounded border border-neutral-300 bg-neutral-50 py-1.5 text-xs font-bold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
                      >
                        {lang === 'hi' ? 'ई-पेपर पढ़ें' : 'Read e-Paper'}
                      </Link>
                      <Link
                        href="/breaking"
                        className="rounded bg-[#c8102e] py-1.5 text-xs font-bold text-white hover:bg-[#9e0c24]"
                      >
                        <T k="watchNow" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* CENTER COLUMN: Live Broadcast Card (Click -> /breaking) -> Auto-Play Video + Horizontal Scroll -> News Feed */}
                <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
                  {/* Live Broadcast / Lead Live Card (Redirects to /breaking on click) */}
                  <Link
                    href="/breaking"
                    className="block rounded-lg border border-neutral-200 bg-white p-4 shadow-2xs group hover:border-[#c8102e] transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="inline-flex items-center gap-1 rounded bg-[#c8102e] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                        LIVE
                      </span>
                      <span className="text-xs font-bold text-neutral-500">
                        {settings?.liveBroadcast?.location || 'Amar Vardan Live'}
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold leading-snug text-neutral-950 group-hover:text-[#c8102e] transition-colors">
                      {settings?.liveBroadcast?.isLive && settings?.liveBroadcast?.headline
                        ? settings.liveBroadcast.headline
                        : lead.title}
                    </h2>
                    <div className="relative mt-3 overflow-hidden rounded-lg bg-neutral-900 aspect-[16/9]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          (videosRaw[0]?.thumbnailUrl as string) || leadImg
                        }
                        alt={settings?.liveBroadcast?.headline || lead.title}
                        className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded bg-black/75 px-2.5 py-1 text-[11px] font-bold text-white">
                        <PlayCircle className="h-3.5 w-3.5 text-[#ff4d67]" />
                        {lang === 'hi' ? 'लाइव प्रसारण देखें' : 'Watch Live Broadcast'}
                      </span>
                    </div>
                    {breaking.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-neutral-100 pt-2.5 text-xs font-semibold text-neutral-700">
                        {breaking.slice(0, 2).map((b) => (
                          <li key={`live-bul-${b._id}`} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c8102e]" />
                            <span className="line-clamp-1">{b.title}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Link>

                  {/* Auto-Play Latest Video + Horizontal Video Scroll */}
                  {videosRaw.length > 0 && (
                    <CenterVideoShowcase
                      videos={videosRaw.map((v) => ({
                        _id: String(v._id),
                        title: String(v.title || ''),
                        mediaUrl: String(v.mediaUrl || ''),
                        thumbnailUrl: String(v.thumbnailUrl || ''),
                      }))}
                    />
                  )}

                  {/* Audio Briefing Player (Admin Configurable) */}
                  {(settings?.audioBriefing?.enabled ?? true) && (
                    <AudioBriefingPlayer
                      title={
                        settings?.audioBriefing?.title || 'Top News Audio Briefing - Daily Edition'
                      }
                      audioUrl={settings?.audioBriefing?.audioUrl || ''}
                      fallbackHeadlines={latest.slice(0, 4).map((a) => a.title)}
                    />
                  )}

                  {/* Center News Feed Ad Slot (Admin Manageable) */}
                  <AdSlot placement="center_feed" />

                  {/* Personalized Followed Categories Indicator */}
                  {followedSlugs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-100 bg-red-50/50 px-3.5 py-2 text-xs">
                      <span className="font-bold text-[#c8102e]">
                        {lang === 'hi' ? 'आपकी फॉलो की गई खबरें:' : 'Following:'}
                      </span>
                      {followedSlugs.map((slug) => (
                        <Link
                          key={`flw-${slug}`}
                          href={`/category/${slug}`}
                          className="rounded-full bg-white border border-red-200 px-2.5 py-0.5 font-semibold text-neutral-800 hover:border-[#c8102e]"
                        >
                          <CatName name={slug} slug={slug} />
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Rich News Feed Cards with Share & Bookmark Footer */}
                  <div className="space-y-4">
                    {centerFeed.map((art) => (
                      <FeedArticleCard key={`feed-${art._id}`} article={art} />
                    ))}
                  </div>

                  {/* Additional Center Stories */}
                  {centerBottomFeed.length > 0 && (
                    <div className="space-y-4">
                      {centerBottomFeed.map((art) => (
                        <FeedArticleCard key={`center-btm-${art._id}`} article={art} />
                      ))}
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN: ट्रेंडिंग (Trending) + Advertisement + Poll (Sticky on scroll) */}
                <div className="lg:col-span-3 order-3 space-y-5 lg:sticky lg:top-14">
                  <div className="rounded-lg border border-neutral-200 bg-white p-4 shadow-2xs">
                    <h2 className="mb-3 border-b border-neutral-200 pb-2 text-base font-extrabold text-neutral-950">
                      {lang === 'hi' ? 'ट्रेंडिंग' : 'Trending'}
                    </h2>
                    {trending[0] && (
                      <article className="pb-3.5 border-b border-neutral-100 group">
                        <h3 className="text-sm font-bold leading-snug text-neutral-950 group-hover:text-[#c8102e]">
                          <Link href={`/news/${trending[0].slug}`}>
                            {trending[0].category && (
                              <span className="text-[#c8102e]">
                                <CatName
                                  name={trending[0].category.name}
                                  slug={trending[0].category.slug}
                                />
                                :{' '}
                              </span>
                            )}
                            {trending[0].title}
                          </Link>
                        </h3>
                        {trending[0].featuredImage && (
                          <Link
                            href={`/news/${trending[0].slug}`}
                            className="mt-2 block overflow-hidden rounded-md bg-neutral-100 aspect-[16/10]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={trending[0].featuredImage}
                              alt={trending[0].featuredImageAlt || trending[0].title}
                              loading="lazy"
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </Link>
                        )}
                      </article>
                    )}

                    <div className="divide-y divide-neutral-100">
                      {trending.slice(1, 6).map((tr) => (
                        <article key={`tr-side-${tr._id}`} className="py-3 last:pb-0 flex items-start justify-between gap-2.5 group">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[13px] font-semibold leading-snug text-neutral-900 group-hover:text-[#c8102e] line-clamp-3">
                              <Link href={`/news/${tr.slug}`}>
                                {tr.category && (
                                  <span className="text-[#c8102e]">
                                    <CatName name={tr.category.name} slug={tr.category.slug} />:{' '}
                                  </span>
                                )}
                                {tr.title}
                              </Link>
                            </h3>
                          </div>
                          {tr.featuredImage && (
                            <Link
                              href={`/news/${tr.slug}`}
                              className="shrink-0 w-20 h-14 overflow-hidden rounded bg-neutral-100"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={tr.featuredImage}
                                alt={tr.featuredImageAlt || tr.title}
                                loading="lazy"
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                              />
                            </Link>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>

                  <div className="text-center space-y-3">
                    <AdSlot placement="right_sidebar" />
                    <AdSlot placement="sidebar" />
                  </div>

                  {(settings?.homepagePoll?.enabled ?? true) && (
                    <HomepagePoll
                      question={
                        settings?.homepagePoll?.question ||
                        'Should tier-2 cities prioritize electric public transit over new highway flyovers?'
                      }
                      initialOptions={
                        settings?.homepagePoll?.options?.length
                          ? settings.homepagePoll.options.map((o) => ({
                              label: o.label,
                              votes: o.votes || 0,
                            }))
                          : [
                              { label: 'Yes', votes: 68 },
                              { label: 'No', votes: 32 },
                            ]
                      }
                    />
                  )}

                  <div className="rounded border border-neutral-200 bg-neutral-50 p-3.5">
                    <div className="flex items-center justify-between border-b border-neutral-200 pb-1.5 mb-1">
                      <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#c8102e]">
                        <T k="mostRead" />
                      </h2>
                      <Link href="/latest" className="text-[11px] font-semibold text-neutral-600 hover:text-[#c8102e]">
                        <T k="more" /> &rarr;
                      </Link>
                    </div>
                    <div className="divide-y divide-neutral-200">
                      {trending.slice(0, 4).map((art, idx) => (
                        <ArticleCard key={art._id} article={art} variant="compact" rank={idx + 1} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="rounded border border-dashed border-neutral-300 bg-neutral-50 p-10 text-center">
              <h2 className="font-serif text-2xl font-bold text-neutral-900">
                Welcome to Amar Vardan Magazine
              </h2>
              <p className="mt-2 text-sm text-neutral-600">
                No published articles yet. Sign in to the Admin CMS to publish your first story.
              </p>
            </section>
          )
        )}

        {/* Full Page Width Ad Strip (1, 2, or 3 Ads side-by-side) */}
        <AdSlot placement="full_width" maxItems={3} className="mt-6" />

        {/* Footer Banner Ad Slot */}
        <AdSlot placement="footer_banner" className="mt-6" />
      </div>
    </>
  );
}
