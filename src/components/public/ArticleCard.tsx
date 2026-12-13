import Link from 'next/link';
import { Clock } from 'lucide-react';
import { timeAgo } from '@/lib/utils';

export interface ArticleCardData {
  _id: string;
  title: string;
  subtitle?: string;
  slug: string;
  shortDescription?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  publishedAt?: string | Date;
  readingTime?: number;
  isBreaking?: boolean;
  category?: { name: string; slug: string } | null;
  author?: { name: string; slug: string } | null;
}

export function ArticleCard({
  article,
  variant = 'grid',
  rank,
}: {
  article: ArticleCardData;
  variant?: 'hero' | 'grid' | 'horizontal' | 'compact' | 'broadsheet';
  rank?: number;
}) {
  const imageSrc =
    article.featuredImage ||
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';

  if (variant === 'broadsheet') {
    return (
      <article className="group flex items-start justify-between gap-4 py-4 border-b border-neutral-200 last:border-b-0">
        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-bold leading-snug text-neutral-950 group-hover:text-[#c8102e] transition-colors">
            <Link href={`/news/${article.slug}`}>{article.title}</Link>
          </h3>
          {article.shortDescription && (
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-neutral-600">
              {article.shortDescription}
            </p>
          )}
        </div>
        <Link
          href={`/news/${article.slug}`}
          className="h-20 w-24 sm:h-24 sm:w-40 shrink-0 overflow-hidden rounded-md bg-neutral-100"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={article.featuredImageAlt || article.title}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group flex items-start gap-3 py-3 border-b border-neutral-100 last:border-b-0">
        {rank !== undefined && (
          <span className="font-serif text-2xl font-black text-neutral-300 group-hover:text-[#c8102e] leading-none pt-0.5">
            {String(rank).padStart(2, '0')}
          </span>
        )}
        <div className="min-w-0 flex-1">
          {article.category && (
            <Link
              href={`/category/${article.category.slug}`}
              className="text-[11px] font-bold uppercase tracking-wider text-[#c8102e]"
            >
              {article.category.name}
            </Link>
          )}
          <h3 className="mt-0.5 font-serif text-sm font-bold leading-snug text-neutral-900 group-hover:text-[#c8102e] transition-colors line-clamp-2">
            <Link href={`/news/${article.slug}`}>{article.title}</Link>
          </h3>
          {article.publishedAt && (
            <p className="mt-1 text-[11px] text-neutral-500">{timeAgo(article.publishedAt)}</p>
          )}
        </div>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group grid grid-cols-12 gap-4 py-4 border-b border-neutral-200 last:border-b-0">
        <Link
          href={`/news/${article.slug}`}
          className="col-span-4 sm:col-span-4 overflow-hidden rounded bg-neutral-100 aspect-[16/10]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={article.featuredImageAlt || article.title}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        <div className="col-span-8 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
            {article.isBreaking && (
              <span className="rounded bg-[#c8102e] px-1.5 py-0.5 text-white">Breaking</span>
            )}
            {article.category && (
              <Link href={`/category/${article.category.slug}`} className="text-[#c8102e]">
                {article.category.name}
              </Link>
            )}
          </div>
          <h3 className="mt-1 font-serif text-base sm:text-lg font-bold leading-snug text-neutral-900 group-hover:text-[#c8102e] transition-colors line-clamp-2">
            <Link href={`/news/${article.slug}`}>{article.title}</Link>
          </h3>
          {article.shortDescription && (
            <p className="mt-1.5 hidden sm:line-clamp-2 text-sm text-neutral-600">
              {article.shortDescription}
            </p>
          )}
          <div className="mt-2 flex items-center gap-3 text-xs text-neutral-500">
            {article.author && <span>By {article.author.name}</span>}
            {article.publishedAt && <span>&bull; {timeAgo(article.publishedAt)}</span>}
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'hero') {
    return (
      <article className="group relative overflow-hidden rounded border border-neutral-200 bg-neutral-950 text-white">
        <Link href={`/news/${article.slug}`} className="block aspect-[16/9] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={article.featuredImageAlt || article.title}
            className="h-full w-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        <div className="bg-gradient-to-t from-black via-black/85 to-transparent p-5 sm:p-7">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            {article.isBreaking && (
              <span className="rounded bg-[#c8102e] px-2 py-0.5 text-white">Breaking</span>
            )}
            {article.category && (
              <Link
                href={`/category/${article.category.slug}`}
                className="text-red-400 hover:text-red-300"
              >
                {article.category.name}
              </Link>
            )}
          </div>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-black leading-tight text-white group-hover:text-red-200 transition-colors">
            <Link href={`/news/${article.slug}`}>{article.title}</Link>
          </h2>
          {article.shortDescription && (
            <p className="mt-2.5 line-clamp-2 text-sm sm:text-base text-neutral-300">
              {article.shortDescription}
            </p>
          )}
          <div className="mt-3 flex items-center gap-3 text-xs text-neutral-400">
            {article.author && <span>By {article.author.name}</span>}
            {article.publishedAt && <span>&bull; {timeAgo(article.publishedAt)}</span>}
            {article.readingTime && (
              <span className="inline-flex items-center gap-1">
                &bull; <Clock className="h-3 w-3" /> {article.readingTime} min read
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  // Default grid card
  return (
    <article className="group flex flex-col overflow-hidden rounded border border-neutral-200 bg-white hover:shadow-md transition-shadow">
      <Link
        href={`/news/${article.slug}`}
        className="aspect-[16/10] w-full overflow-hidden bg-neutral-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={article.featuredImageAlt || article.title}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
          {article.isBreaking && (
            <span className="rounded bg-[#c8102e] px-1.5 py-0.5 text-white">Breaking</span>
          )}
          {article.category && (
            <Link href={`/category/${article.category.slug}`} className="text-[#c8102e]">
              {article.category.name}
            </Link>
          )}
        </div>
        <h3 className="mt-1.5 font-serif text-base font-bold leading-snug text-neutral-900 group-hover:text-[#c8102e] transition-colors line-clamp-3">
          <Link href={`/news/${article.slug}`}>{article.title}</Link>
        </h3>
        {article.shortDescription && (
          <p className="mt-2 line-clamp-2 text-xs sm:text-sm text-neutral-600">
            {article.shortDescription}
          </p>
        )}
        <div className="mt-auto pt-3 flex items-center justify-between text-[11px] text-neutral-500">
          <span>{article.author?.name || 'Amar Vardan Desk'}</span>
          {article.publishedAt && <span>{timeAgo(article.publishedAt)}</span>}
        </div>
      </div>
    </article>
  );
}
