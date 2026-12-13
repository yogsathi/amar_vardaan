'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PlaySquare, X } from 'lucide-react';
import { T } from './TranslatedText';

export interface TickerItem {
  _id: string;
  title: string;
  slug: string;
}

export function BreakingTicker({ items }: { items: TickerItem[] }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !items || items.length === 0) return null;

  const lead = items[0];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-3">
      <div className="flex items-center justify-between gap-3 rounded bg-[#d91c2b] px-3 py-2 text-white shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-white px-2.5 py-1 text-[11px] font-bold text-[#d91c2b]">
            <PlaySquare className="h-3.5 w-3.5" />
            <T k="nowPlaying" />
          </span>
          <Link
            href={`/news/${lead.slug}`}
            className="truncate text-xs sm:text-sm font-bold hover:underline"
          >
            {lead.title}
          </Link>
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
