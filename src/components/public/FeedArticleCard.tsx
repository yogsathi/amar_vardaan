'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { translateCategory } from '@/lib/i18n';
import type { ArticleCardData } from './ArticleCard';
import { ThumbsUp, Bookmark, Share2, Check } from 'lucide-react';

export function FeedArticleCard({ article }: { article: ArticleCardData }) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const catLabel = article.category
    ? translateCategory(article.category.name, article.category.slug, lang)
    : lang === 'hi'
    ? 'समाचार'
    : 'News';

  const dateLabel = article.publishedAt
    ? new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(article.publishedAt))
    : '';

  const handleCopy = () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/news/${article.slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="rounded-lg border border-neutral-200 bg-white p-4 shadow-2xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-base sm:text-[17px] font-bold leading-snug text-neutral-950">
            <Link href={`/news/${article.slug}`} className="hover:text-[#c8102e] transition-colors">
              <span className="text-[#c8102e]">{catLabel}: </span>
              {article.title}
            </Link>
          </h3>
          {article.shortDescription && (
            <p className="mt-1.5 text-xs text-neutral-600 line-clamp-2">
              {article.shortDescription}
            </p>
          )}
        </div>

        {article.featuredImage && (
          <Link
            href={`/news/${article.slug}`}
            className="shrink-0 w-28 sm:w-32 aspect-[16/10] overflow-hidden rounded-md bg-neutral-100"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.featuredImage}
              alt={article.featuredImageAlt || article.title}
              loading="lazy"
              className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </Link>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-500">
        {article.category ? (
          <Link
            href={`/category/${article.category.slug}`}
            className="font-semibold text-neutral-600 hover:text-[#c8102e]"
          >
            {catLabel}
          </Link>
        ) : (
          <span>{catLabel}</span>
        )}
        <span>{dateLabel}</span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-2.5 text-neutral-500">
        <button
          type="button"
          onClick={() => setLiked((v) => !v)}
          aria-label="Like story"
          className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors ${
            liked ? 'text-[#c8102e]' : 'hover:text-neutral-800'
          }`}
        >
          <ThumbsUp className={`h-4 w-4 ${liked ? 'fill-[#c8102e]' : ''}`} />
          <span>{liked ? (lang === 'hi' ? 'पसंद' : 'Liked') : ''}</span>
        </button>

        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            `/news/${article.slug}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1877f2] text-xs font-black text-white hover:opacity-90"
        >
          f
        </a>

        <button
          type="button"
          onClick={() => setSaved((v) => !v)}
          aria-label="Bookmark story"
          className={`transition-colors ${saved ? 'text-[#c8102e]' : 'hover:text-neutral-800'}`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#c8102e]' : ''}`} />
        </button>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy story link"
          className="inline-flex items-center gap-1 text-xs hover:text-[#c8102e]"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}
