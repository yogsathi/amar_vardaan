import Link from 'next/link';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { Category } from '@/models/Category';
import { GalleryItem } from '@/models/GalleryItem';
import { getOrCreateSettings } from '@/lib/settings';
import { ArticleCard, type ArticleCardData } from '@/components/public/ArticleCard';
import { AdSlot } from '@/components/public/AdSlot';
import { AudioBriefingPlayer } from '@/components/public/AudioBriefingPlayer';
import { HomepagePoll } from '@/components/public/HomepagePoll';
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
  try {
    await connectDB();
    const cookieStore = await cookies();
    lang = cookieStore.get('av_lang')?.value === 'en' ? 'en' : 'hi';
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
        .sort({ publishedAt: -1 })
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
        .limit(4)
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
  const centerFeed = latest
    .filter(
      (a) =>
        a._id !== lead?._id &&
        a._id !== leftTop?._id &&
        !leftBriefs.some((b) => b._id === a._id)
    )
    .slice(0, 5);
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
        {/* 1. BROADSHEET 3-COLUMN HERO + FEED (Screenshots 1 & 2) */}
        {heroSection && (
          lead ? (
            <section aria-label={heroSection.title}>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* LEFT COLUMN: Top thumbnail brief + category-labeled briefs */}
                <div className="lg:col-span-3 order-2 lg:order-1 flex flex-col divide-y divide-neutral-200">
                  {leftTop && (
                    <article className="pb-4 group">
                      <h3 className="text-[15px] font-medium leading-snug text-neutral-900 group-hover:text-[#c8102e]">
                        <Link href={`/news/${leftTop.slug}`}>{leftTop.title}</Link>
                      </h3>
                      {leftTop.featuredImage && (
                        <Link
                          href={`/news/${leftTop.slug}`}
                          className="mt-2.5 block overflow-hidden rounded-md bg-neutral-100 aspect-[16/10]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={leftTop.featuredImage}
                            alt={leftTop.featuredImageAlt || leftTop.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </Link>
                      )}
                    </article>
                  )}

                  {leftBriefs.map((brief) => (
                    <article key={brief._id} className="py-3.5 group">
                      {brief.category && (
                        <Link
                          href={`/category/${brief.category.slug}`}
                          className="block text-[11px] font-bold text-[#c8102e] mb-1"
                        >
                          <CatName name={brief.category.name} slug={brief.category.slug} />
                        </Link>
                      )}
                      <h3 className="text-[14px] font-medium leading-snug text-neutral-900 group-hover:text-[#c8102e]">
                        <Link href={`/news/${brief.slug}`}>{brief.title}</Link>
                      </h3>
                    </article>
                  ))}

                  <div className="pt-4 pb-4">
                    <div className="rounded-lg border border-red-100 bg-red-50/40 p-4 text-center">
                      <p className="text-xs font-bold text-neutral-800">
                        <T k="stayUpdated" />
                      </p>
                      <Link
                        href="/breaking"
                        className="mt-2.5 inline-block w-full rounded bg-[#c8102e] py-2 text-xs font-bold text-white hover:bg-[#9e0c24]"
                      >
                        <T k="watchNow" />
                      </Link>
                    </div>
                  </div>

                  {/* Additional Left Briefs to balance column height */}
                  {(leftExtraBriefs.length > 0 ? leftExtraBriefs : trending.slice(0, 3)).map((brief) => (
                    <article key={`left-ext-${brief._id}`} className="py-3.5 group">
                      {brief.category && (
                        <Link
                          href={`/category/${brief.category.slug}`}
                          className="block text-[11px] font-bold text-[#c8102e] mb-1"
                        >
                          <CatName name={brief.category.name} slug={brief.category.slug} />
                        </Link>
                      )}
                      <h3 className="text-[14px] font-medium leading-snug text-neutral-900 group-hover:text-[#c8102e]">
                        <Link href={`/news/${brief.slug}`}>{brief.title}</Link>
                      </h3>
                    </article>
                  ))}
                </div>

                {/* CENTER COLUMN: Headline ABOVE large rounded hero image + Broadsheet rows */}
                <div className="lg:col-span-6 order-1 lg:order-2">
                  <article className="group pb-5 border-b border-neutral-200">
                    <h1 className="text-2xl sm:text-[28px] font-extrabold leading-tight tracking-tight text-neutral-950 group-hover:text-[#c8102e] transition-colors">
                      <Link href={`/news/${lead.slug}`}>{lead.title}</Link>
                    </h1>
                    <Link
                      href={`/news/${lead.slug}`}
                      className="mt-3 block overflow-hidden rounded-lg bg-neutral-100 aspect-[16/10]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={leadImg}
                        alt={lead.featuredImageAlt || lead.title}
                        className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </Link>
                  </article>

                  {/* Center Feed Rows (Text Left, Rounded Thumbnail Right) */}
                  <div className="divide-y divide-neutral-200">
                    {centerFeed.map((art) => (
                      <ArticleCard key={art._id} article={art} variant="broadsheet" />
                    ))}
                  </div>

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

                  {/* Additional Center Stories below Audio Player to balance column height */}
                  {centerBottomFeed.length > 0 && (
                    <div className="mt-5 divide-y divide-neutral-200 border-t border-neutral-200">
                      {centerBottomFeed.map((art) => (
                        <ArticleCard key={`center-btm-${art._id}`} article={art} variant="broadsheet" />
                      ))}
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN: Advertisement + Featured Videos + Most Read */}
                <div className="lg:col-span-3 order-3 space-y-6">
                  <div className="text-center">
                    <span className="mb-1 block text-[11px] text-neutral-400">
                      <T k="advertisement" />
                    </span>
                    <AdSlot placement="sidebar" />
                    <div className="mt-1 rounded bg-neutral-200/70 min-h-[210px] flex items-center justify-center text-xs text-neutral-500 border border-neutral-200">
                      <Link href="/advertise" className="hover:text-[#c8102e] px-4 text-center">
                        <T k="advertiseWithUs" />
                      </Link>
                    </div>
                  </div>

                  {videosRaw.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="flex items-center gap-1 text-base font-extrabold text-neutral-950">
                          <Link href="/video-gallery" className="hover:text-[#c8102e] inline-flex items-center">
                            <T k="featuredVideos" /> <ChevronRight className="h-4 w-4" />
                          </Link>
                        </h2>
                      </div>
                      <div className="space-y-4">
                        {videosRaw.slice(0, 2).map((vid) => (
                          <Link
                            key={String(vid._id)}
                            href="/video-gallery"
                            className="group block"
                          >
                            <div className="relative aspect-video overflow-hidden rounded-lg bg-neutral-900">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={vid.thumbnailUrl}
                                alt={vid.title}
                                loading="lazy"
                                className="h-full w-full object-cover opacity-90 group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#c8102e] shadow">
                                  <PlayCircle className="h-6 w-6" />
                                </div>
                              </div>
                            </div>
                            <h3 className="mt-2 text-xs font-bold leading-snug text-neutral-900 group-hover:text-[#c8102e] line-clamp-2">
                              {vid.title}
                            </h3>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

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

        {/* 2. TRENDING NEWS PILL STRIP (Screenshot 2 & 3) */}
        {allTags.length > 0 && (
          <section className="mt-8 flex items-center gap-3 overflow-x-auto no-scrollbar py-2">
            <span className="shrink-0 text-xs font-bold text-neutral-900">
              <T k="trendingNews" />
            </span>
            {allTags.map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="shrink-0 rounded border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] capitalize"
              >
                {tag}
              </Link>
            ))}
          </section>
        )}

        <BroadsheetDivider />

        {/* 3. 3-COLUMN CATEGORY SHOWCASE (Screenshot 4) */}
        {categoryGridSections.length > 0 && (
          <section className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {categoryGridSections.slice(0, 3).map((sec) => {
              const items = categoryArticlesMap.get(sec.id) || [];
              const topItem = items[0];
              const subItems = items.slice(1, 3);
              return (
                <div key={sec.id} className="space-y-4">
                  <h2 className="text-lg font-extrabold text-neutral-950">
                    <Link
                      href={`/category/${sec.categorySlug}`}
                      className="inline-flex items-center hover:text-[#c8102e]"
                    >
                      <CatName name={sec.title} slug={sec.categorySlug} /> <ChevronRight className="h-4 w-4" />
                    </Link>
                  </h2>
                  {topItem && (
                    <article className="group flex gap-3 items-start pb-3 border-b border-neutral-200">
                      {topItem.featuredImage && (
                        <Link
                          href={`/news/${topItem.slug}`}
                          className="h-20 w-28 shrink-0 overflow-hidden rounded bg-neutral-100"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={topItem.featuredImage}
                            alt={topItem.featuredImageAlt || topItem.title}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </Link>
                      )}
                      <h3 className="text-sm font-bold leading-snug text-neutral-900 group-hover:text-[#c8102e] line-clamp-3">
                        <Link href={`/news/${topItem.slug}`}>{topItem.title}</Link>
                      </h3>
                    </article>
                  )}
                  {subItems.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {subItems.map((sub) => (
                        <Link
                          key={sub._id}
                          href={`/news/${sub.slug}`}
                          className="font-medium leading-snug text-neutral-700 hover:text-[#c8102e] line-clamp-3"
                        >
                          {sub.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        <BroadsheetDivider />

        {/* 4. SPLIT FEATURE & EDITORIAL SHOWCASE (Screenshot 4 bottom) */}
        {(editors.length > 0 || latest.length > 4) && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-neutral-950">
                <Link href="/latest" className="inline-flex items-center hover:text-[#c8102e]">
                  <T k="editorialTop" /> <ChevronRight className="h-5 w-5" />
                </Link>
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                {(editors[0] || latest[0]) && (
                  <ArticleCard article={editors[0] || latest[0]} variant="hero" />
                )}
              </div>
              <div className="lg:col-span-5 divide-y divide-neutral-200 border-x border-neutral-100 px-2">
                {(editors.length >= 4 ? editors : latest.slice(0, 6)).map((art) => (
                  <div key={art._id} className="py-2.5">
                    <Link
                      href={`/news/${art.slug}`}
                      className="text-sm font-medium text-neutral-900 hover:text-[#c8102e] line-clamp-2"
                    >
                      {art.title}
                    </Link>
                  </div>
                ))}
              </div>
              <div className="lg:col-span-3 space-y-4">
                <AdSlot placement="homepage_banner" />
                {photosRaw.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-neutral-950 mb-2">
                      <Camera className="h-4 w-4 text-[#c8102e]" />
                      <Link href="/photo-gallery" className="hover:text-[#c8102e]">
                        <T k="photoGallery" /> &gt;
                      </Link>
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {photosRaw.slice(0, 2).map((p) => (
                        <Link key={String(p._id)} href="/photo-gallery" className="group block">
                          <div className="aspect-[16/10] overflow-hidden rounded bg-neutral-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.thumbnailUrl}
                              alt={p.title}
                              loading="lazy"
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <p className="mt-1 text-[11px] font-semibold text-neutral-800 line-clamp-2">
                            {p.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 5. BREAKING NEWS STRIP */}
        {breaking.length > 1 && (
          <>
            <BroadsheetDivider />
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#c8102e]">
                  <Flame className="h-5 w-5" />
                  <T k="breakingDeveloping" />
                </h2>
                <Link
                  href="/breaking"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#c8102e] hover:underline"
                >
                  <T k="viewAll" /> <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {breaking.slice(0, 4).map((art) => (
                  <ArticleCard key={art._id} article={art} variant="grid" />
                ))}
              </div>
            </section>
          </>
        )}

        {/* 6. 6-CARD VISUAL STORY STRIP (Screenshot 6) */}
        {latest.length > 0 && (
          <>
            <BroadsheetDivider />
            <section>
              <h2 className="mb-4 text-lg font-extrabold text-neutral-950">
                <Link href="/latest" className="inline-flex items-center hover:text-[#c8102e]">
                  <T k="latestHighlights" /> <ChevronRight className="h-4 w-4" />
                </Link>
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {latest.slice(0, 6).map((art) => (
                  <Link key={art._id} href={`/news/${art.slug}`} className="group block">
                    <div className="aspect-[16/10] overflow-hidden rounded bg-neutral-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          art.featuredImage ||
                          'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80'
                        }
                        alt={art.featuredImageAlt || art.title}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <h3 className="mt-2 text-xs font-semibold leading-snug text-neutral-900 group-hover:text-[#c8102e] line-clamp-3">
                      {art.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}

        {/* 7. IN FOCUS TAG BAR (Screenshot 5 & 6) */}
        {allTags.length > 0 && (
          <section className="mt-8 flex items-center gap-2.5 overflow-x-auto no-scrollbar border-t border-neutral-200 pt-5">
            <span className="shrink-0 rounded bg-neutral-200 px-2.5 py-1 text-xs font-bold text-neutral-800">
              <T k="inFocus" />
            </span>
            {allTags.map((tag) => (
              <Link
                key={`focus-${tag}`}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="shrink-0 rounded border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] capitalize"
              >
                {tag}
              </Link>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
