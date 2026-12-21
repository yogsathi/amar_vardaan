'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { toYouTubeEmbedUrl } from '@/lib/youtube';
import { Play, ChevronRight, Video } from 'lucide-react';

export interface TopVideoItem {
  _id: string;
  title: string;
  mediaUrl: string;
  thumbnailUrl?: string;
}

export function TopVideoStrip({ videos }: { videos: TopVideoItem[] }) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || paused || videos.length <= 1) return;

    const timer = setInterval(() => {
      if (!scrollRef.current) return;
      const container = scrollRef.current;
      if (container.scrollWidth <= container.clientWidth + 4) return;
      const step = Math.min(300, container.clientWidth * 0.85);
      const nextLeft = container.scrollLeft + step;
      if (nextLeft >= container.scrollWidth - container.clientWidth - 4) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollTo({ left: nextLeft, behavior: 'smooth' });
      }
    }, 3500);

    return () => clearInterval(timer);
  }, [paused, videos.length]);

  if (!videos || videos.length === 0) return null;

  // When 1-3 videos exist, fill the full width evenly on desktop; use horizontal scrollbar for 4+ videos
  const desktopGridClass =
    videos.length === 1
      ? 'md:grid md:grid-cols-1 md:max-w-2xl md:mx-auto'
      : videos.length === 2
      ? 'md:grid md:grid-cols-2'
      : videos.length === 3
      ? 'md:grid md:grid-cols-3'
      : 'md:flex md:overflow-x-auto md:pb-2 md:snap-x';

  const cardWidthClass =
    videos.length <= 3
      ? 'shrink-0 w-72 sm:w-80 md:w-full'
      : 'snap-start shrink-0 w-64 sm:w-72';

  return (
    <section
      aria-label="Video Strip"
      className="mb-6 rounded-lg border border-neutral-200 bg-white p-3.5 sm:p-4 shadow-2xs"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-neutral-950">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#c8102e] text-white">
            <Video className="h-3.5 w-3.5" />
          </span>
          <span>{lang === 'hi' ? 'प्रमुख वीडियो' : 'Featured Videos'}</span>
        </h2>
        <Link
          href="/video-gallery"
          className="inline-flex items-center gap-0.5 text-xs font-bold text-[#c8102e] hover:underline"
        >
          {lang === 'hi' ? 'सभी देखें' : 'View All'} <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div
        ref={scrollRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
        className={`flex gap-3.5 overflow-x-auto no-scrollbar pb-2 snap-x ${desktopGridClass}`}
      >
        {videos.map((vid) => {
          const ytEmbed = toYouTubeEmbedUrl(vid.mediaUrl, true);
          const isMp4 = Boolean(
            vid.mediaUrl && !ytEmbed && !vid.mediaUrl.includes('dQw4w9WgXcQ')
          );

          return (
            <div
              key={`top-vid-${vid._id}`}
              className={`${cardWidthClass} rounded-lg border border-neutral-200 bg-neutral-50 overflow-hidden`}
            >
              <div className="relative aspect-video w-full bg-black">
                {ytEmbed ? (
                  <iframe
                    src={ytEmbed}
                    title={vid.title}
                    width="100%"
                    height="100%"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                  />
                ) : isMp4 ? (
                  <video
                    src={vid.mediaUrl}
                    poster={vid.thumbnailUrl || undefined}
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <Link href="/video-gallery" className="relative block h-full w-full group">
                    {vid.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={vid.thumbnailUrl}
                        alt={vid.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-neutral-900 text-white/60">
                        <Play className="h-8 w-8" />
                      </div>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c8102e] text-white shadow-md">
                        <Play className="h-4 w-4 fill-white ml-0.5" />
                      </span>
                    </span>
                  </Link>
                )}
              </div>
              <div className="p-2.5">
                <h3 className="text-xs sm:text-sm font-bold leading-snug text-neutral-900 line-clamp-2">
                  {vid.title}
                </h3>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
