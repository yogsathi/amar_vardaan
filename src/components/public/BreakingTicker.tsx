'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { PlaySquare, X } from 'lucide-react';
import { T } from './TranslatedText';

export interface TickerItem {
  _id: string;
  title: string;
  slug: string;
}

interface CombinedTickerItem {
  id: string;
  title: string;
  href: string;
  external?: boolean;
  source?: string;
}

export function BreakingTicker({ items }: { items: TickerItem[] }) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  const [dismissed, setDismissed] = useState(false);
  const [externalHeadlines, setExternalHeadlines] = useState<
    { title: string; url: string; source: string }[]
  >([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/news/live-headlines?lang=${lang}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.success && Array.isArray(d.data?.headlines)) {
          setExternalHeadlines(d.data.headlines);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const combined = useMemo<CombinedTickerItem[]>(() => {
    const internal: CombinedTickerItem[] = (items || []).map((it) => ({
      id: `int-${it._id}`,
      title: it.title,
      href: `/news/${it.slug}`,
      external: false,
    }));
    const ext: CombinedTickerItem[] = externalHeadlines.map((h, i) => ({
      id: `ext-${i}`,
      title: h.title,
      href: h.url,
      external: true,
      source: h.source,
    }));
    return [...internal, ...ext];
  }, [items, externalHeadlines]);

  useEffect(() => {
    if (combined.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % combined.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [combined.length]);

  if (dismissed || combined.length === 0) return null;

  const current = combined[activeIdx % combined.length] || combined[0];

  return (
    <div className="mx-auto w-full max-w-7xl px-3 sm:px-4 pt-3 overflow-hidden">
      <div className="flex w-full items-center justify-between gap-2 sm:gap-3 rounded bg-[#d91c2b] px-2.5 sm:px-3 py-2 text-white shadow-xs overflow-hidden">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-white px-2 py-1 text-[10px] sm:text-[11px] font-bold text-[#d91c2b] whitespace-nowrap">
            <PlaySquare className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <T k="nowPlaying" />
          </span>

          {current.external ? (
            <a
              href={current.href}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate text-xs sm:text-sm font-bold hover:underline"
              title={current.title}
            >
              {current.source && (
                <span className="mr-1.5 rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-semibold">
                  {current.source}
                </span>
              )}
              {current.title}
            </a>
          ) : (
            <Link
              href={current.href}
              className="min-w-0 flex-1 truncate text-xs sm:text-sm font-bold hover:underline"
              title={current.title}
            >
              {current.title}
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss breaking alert"
          className="shrink-0 p-0.5 text-white/80 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
