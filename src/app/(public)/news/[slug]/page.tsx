import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { env } from '@/lib/env';
import { formatDateTime } from '@/lib/utils';
import { ArticleCard } from '@/components/public/ArticleCard';
import { ShareBar } from '@/components/public/ShareBar';
import { AdSlot } from '@/components/public/AdSlot';
import { CommentsSection } from '@/components/public/CommentsSection';
import { Clock, ChevronRight, ArrowLeft, ArrowRight, User as UserIcon } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const article = await Article.findOne({ slug, status: 'published' })
    .select('title shortDescription seoTitle seoDescription canonicalUrl ogImage featuredImage tags publishedAt updatedAt')
    .populate('author', 'name')
    .lean();

  if (!article) {
    return { title: 'Article Not Found' };
  }

  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.shortDescription;
  const canonical = article.canonicalUrl || `${env.SITE_URL}/news/${slug}`;
  const ogImage = article.ogImage || article.featuredImage;

  return {
    title,
    description,
    keywords: article.tags,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'article',
      publishedTime: article.publishedAt ? new Date(article.publishedAt).toISOString() : undefined,
      modifiedTime: article.updatedAt ? new Date(article.updatedAt).toISOString() : undefined,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();

  const article = await Article.findOneAndUpdate(
    { slug, status: 'published' },
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate('category', 'name slug')
    .populate('subcategory', 'name slug')
    .populate('author', 'name slug bio avatar')
    .lean();

  if (!article) {
    notFound();
  }

  const category = article.category as unknown as { _id?: unknown; name: string; slug: string } | null;
  const author = article.author as unknown as {
    _id?: unknown;
    name: string;
    slug: string;
    bio?: string;
    avatar?: string;
  } | null;

  const [relatedRaw, trendingRaw, prevArticle, nextArticle] = await Promise.all([
    Article.find({
      status: 'published',
      _id: { $ne: article._id },
      category: category?._id,
    })
      .sort({ publishedAt: -1 })
      .limit(4)
      .select('title slug shortDescription featuredImage featuredImageAlt publishedAt category author')
      .populate('category', 'name slug')
      .populate('author', 'name slug')
      .lean(),
    Article.find({ status: 'published', _id: { $ne: article._id } })
      .sort({ isTrending: -1, views: -1 })
      .limit(6)
      .select('title slug publishedAt category')
      .populate('category', 'name slug')
      .lean(),
    Article.findOne({
      status: 'published',
      publishedAt: { $lt: article.publishedAt || article.createdAt },
    })
      .sort({ publishedAt: -1 })
      .select('title slug')
      .lean(),
    Article.findOne({
      status: 'published',
      publishedAt: { $gt: article.publishedAt || article.createdAt },
    })
      .sort({ publishedAt: 1 })
      .select('title slug')
      .lean(),
  ]);

  const articleUrl = `${env.SITE_URL}/news/${article.slug}`;

  const newsArticleLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.shortDescription,
    image: article.featuredImage ? [article.featuredImage] : [],
    datePublished: new Date(article.publishedAt || article.createdAt).toISOString(),
    dateModified: new Date(article.updatedAt).toISOString(),
    author: author
      ? {
          '@type': 'Person',
          name: author.name,
          url: `${env.SITE_URL}/author/${author.slug}`,
        }
      : { '@type': 'Organization', name: 'Amar Vardan Magazine' },
    publisher: {
      '@type': 'Organization',
      name: 'Amar Vardan Magazine',
      url: env.SITE_URL,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.SITE_URL },
      ...(category
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: category.name,
              item: `${env.SITE_URL}/category/${category.slug}`,
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: category ? 3 : 2,
        name: article.title,
        item: articleUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(newsArticleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-neutral-500">
          <Link href="/" className="hover:text-[#c8102e]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          {category && (
            <>
              <Link href={`/category/${category.slug}`} className="font-semibold text-[#c8102e]">
                {category.name}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          )}
          <span className="truncate text-neutral-700">{article.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Article Column */}
          <article className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
              {article.isBreaking && (
                <span className="rounded bg-[#c8102e] px-2 py-0.5 text-white">Breaking News</span>
              )}
              {category && (
                <Link href={`/category/${category.slug}`} className="text-[#c8102e]">
                  {category.name}
                </Link>
              )}
            </div>

            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-black leading-tight text-neutral-950">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="mt-3 text-lg sm:text-xl text-neutral-600 font-normal leading-snug">
                {article.subtitle}
              </p>
            )}

            {/* Meta Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-600">
              {author && (
                <Link
                  href={`/author/${author.slug}`}
                  className="inline-flex items-center gap-1.5 font-bold text-neutral-900 hover:text-[#c8102e]"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#c8102e]" />
                  By {author.name}
                </Link>
              )}
              <span>Published: {formatDateTime(article.publishedAt || article.createdAt)}</span>
              {article.updatedAt && (
                <span>Updated: {formatDateTime(article.updatedAt)}</span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {article.readingTime || 2} min read
              </span>
            </div>

            <div className="mt-4">
              <ShareBar title={article.title} url={articleUrl} />
            </div>

            {/* Cover Image */}
            {article.featuredImage && (
              <figure className="mt-6">
                <div className="overflow-hidden rounded bg-neutral-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={article.featuredImage}
                    alt={article.featuredImageAlt || article.title}
                    className="w-full max-h-[520px] object-cover"
                  />
                </div>
                {(article.featuredImageCaption || article.featuredImageAttribution) && (
                  <figcaption className="mt-2 text-xs text-neutral-500">
                    {article.featuredImageCaption}
                    {article.featuredImageAttribution && (
                      <span className="ml-1 font-medium">
                        (Credit: {article.featuredImageAttribution})
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Article Body */}
            <div
              className="editorial-prose mt-6"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            <AdSlot placement="in_article" className="my-8" />

            {/* Gallery Images */}
            {article.galleryImages && article.galleryImages.length > 0 && (
              <div className="mt-8 space-y-4">
                <h3 className="font-serif text-lg font-bold text-neutral-900">Photo Highlights</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {article.galleryImages.map((img, i) => (
                    <figure key={i} className="overflow-hidden rounded border border-neutral-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.alt || article.title}
                        loading="lazy"
                        className="h-52 w-full object-cover"
                      />
                      {img.caption && (
                        <figcaption className="p-2 text-xs text-neutral-600">
                          {img.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase text-neutral-500">Tags:</span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-neutral-300 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Author Box */}
            {author && (
              <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-5 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#c8102e] text-white font-serif font-bold text-lg">
                  {author.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <Link
                    href={`/author/${author.slug}`}
                    className="font-serif text-base font-bold text-neutral-900 hover:text-[#c8102e]"
                  >
                    {author.name}
                  </Link>
                  {author.bio && <p className="mt-1 text-sm text-neutral-600">{author.bio}</p>}
                </div>
              </div>
            )}

            {/* Previous / Next Article Navigation */}
            <div className="mt-8 grid grid-cols-1 gap-4 border-y border-neutral-200 py-5 sm:grid-cols-2">
              <div>
                {prevArticle && (
                  <Link href={`/news/${prevArticle.slug}`} className="group block">
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-neutral-500">
                      <ArrowLeft className="h-3.5 w-3.5" /> Previous Story
                    </span>
                    <p className="mt-1 font-serif text-sm font-bold text-neutral-900 group-hover:text-[#c8102e] line-clamp-2">
                      {prevArticle.title}
                    </p>
                  </Link>
                )}
              </div>
              <div className="sm:text-right">
                {nextArticle && (
                  <Link href={`/news/${nextArticle.slug}`} className="group block">
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-neutral-500">
                      Next Story <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <p className="mt-1 font-serif text-sm font-bold text-neutral-900 group-hover:text-[#c8102e] line-clamp-2">
                      {nextArticle.title}
                    </p>
                  </Link>
                )}
              </div>
            </div>

            <CommentsSection articleId={String(article._id)} />
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            <AdSlot placement="sidebar" />

            <div className="rounded border border-neutral-200 bg-neutral-50 p-4">
              <h2 className="border-b-2 border-[#c8102e] pb-2 font-serif text-lg font-black uppercase text-neutral-900">
                Trending Stories
              </h2>
              <div className="divide-y divide-neutral-200">
                {trendingRaw.map((item, idx) => (
                  <ArticleCard
                    key={String(item._id)}
                    article={{
                      _id: String(item._id),
                      title: item.title,
                      slug: item.slug,
                      publishedAt: item.publishedAt
                        ? new Date(item.publishedAt).toISOString()
                        : undefined,
                      category: item.category as unknown as { name: string; slug: string } | null,
                    }}
                    variant="compact"
                    rank={idx + 1}
                  />
                ))}
              </div>
            </div>

            {relatedRaw.length > 0 && (
              <div className="rounded border border-neutral-200 bg-white p-4">
                <h2 className="border-b-2 border-neutral-900 pb-2 font-serif text-lg font-black uppercase text-neutral-900">
                  Related Coverage
                </h2>
                <div className="mt-3 space-y-4">
                  {relatedRaw.map((item) => (
                    <ArticleCard
                      key={String(item._id)}
                      article={{
                        _id: String(item._id),
                        title: item.title,
                        slug: item.slug,
                        featuredImage: item.featuredImage,
                        featuredImageAlt: item.featuredImageAlt,
                        publishedAt: item.publishedAt
                          ? new Date(item.publishedAt).toISOString()
                          : undefined,
                        category: item.category as unknown as { name: string; slug: string } | null,
                        author: item.author as unknown as { name: string; slug: string } | null,
                      }}
                      variant="grid"
                    />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
