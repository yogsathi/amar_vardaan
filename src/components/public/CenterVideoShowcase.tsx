'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { Play, ChevronRight } from 'lucide-react';

export interface VideoShowcaseItem {
  _id: string;
  title: string;
  mediaUrl: string;
  thumbnailUrl?: string;
}

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url || url.includes('dQw4w9WgXcQ')) return null;
  try {
    const u = new URL(url);
    let id = '';
    if (u.hostname.includes('youtu.be')) {
      id = u.pathname.replace('/', '').trim();
    } else if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) {
        id = u.pathname.replace('/embed/', '').split('/')[0];
      } else {
        id = u.searchParams.get('v') || '';
      }
    }
    if (!id) return null;
    return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0`;
  } catch {
    return null;
  }
}

export function CenterVideoShowcase({ videos }: { videos: VideoShowcaseItem[] }) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  const [activeIdx, setActiveIdx] = useState(0);

  if (!videos || videos.length === 0) return null;

  const active = videos[activeIdx] || videos[0];
  const ytEmbed = getYouTubeEmbedUrl(active.mediaUrl);
  const hasPlayableMp4 = Boolean(active.mediaUrl && !active.mediaUrl.includes('dQw4w9WgXcQ') && !ytEmbed);

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-2xs">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base sm:text-lg font-extrabold text-neutral-950 flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-[#c8102e]" />
          {lang === 'hi' ? 'लेटेस्ट वीडियो' : 'Latest Videos'}
        </h2>
        <Link
          href="/video-gallery"
          className="inline-flex items-center gap-0.5 text-xs font-bold text-[#c8102e] hover:underline"
        >
          {lang === 'hi' ? 'और देखें' : 'More'} <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Main Full-Width Auto-Play Video Player */}
      <div className="relative w-full overflow-hidden rounded-lg bg-black aspect-video">
        {ytEmbed ? (
          <iframe
            key={active._id}
            src={ytEmbed}
            title={active.title}
            width="100%"
            height="100%"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : hasPlayableMp4 ? (
          <video
            key={active._id}
            src={active.mediaUrl}
            poster={active.thumbnailUrl || undefined}
            autoPlay
            muted
            loop
            playsInline
            controls
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <Link href="/video-gallery" className="absolute inset-0 block group">
            {active.thumbnailUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={active.thumbnailUrl}
                alt={active.title}
                className="h-full w-full object-cover opacity-90 group-hover:scale-105 transition-transform"
              />
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/30">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#c8102e] text-white shadow-lg">
                <Play className="h-6 w-6 fill-white ml-0.5" />
              </span>
            </span>
          </Link>
        )}
      </div>

      <h3 className="mt-3 text-base sm:text-lg font-extrabold leading-snug text-neutral-950">
        {active.title}
      </h3>

      {/* Horizontal Scrollable Video Strip */}
      {videos.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 snap-x">
          {videos.map((vid, idx) => (
            <button
              key={vid._id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`snap-start shrink-0 w-44 text-left group rounded-md border p-1.5 transition-colors ${
                idx === activeIdx
                  ? 'border-[#c8102e] bg-red-50/40'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
              }`}
            >
              <div className="relative aspect-video overflow-hidden rounded bg-neutral-900">
                {vid.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-neutral-800 text-white/70">
                    <Play className="h-5 w-5" />
                  </div>
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white">
                    <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                  </span>
                </span>
              </div>
              <p className="mt-1.5 text-xs font-semibold leading-snug text-neutral-900 line-clamp-2 group-hover:text-[#c8102e]">
                {vid.title}
              </p>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
