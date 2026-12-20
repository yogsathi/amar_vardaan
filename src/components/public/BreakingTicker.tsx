'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { X } from 'lucide-react';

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
  const pathname = usePathname();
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

  if (pathname?.startsWith('/epaper') || dismissed || combined.length === 0) return null;

  const current = combined[activeIdx % combined.length] || combined[0];

  return (
    <div className="mx-auto w-full max-w-7xl px-3 sm:px-4 pt-3 overflow-hidden">
      <div className="flex w-full items-center justify-between gap-2 sm:gap-3 rounded bg-[#d91c2b] px-2.5 sm:px-3 py-2 text-white shadow-xs overflow-hidden">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-white animate-pulse" />
          {current.external ? (
            <a
              href={current.href}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate text-xs sm:text-sm font-bold hover:underline"
              title={current.title}
            >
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
