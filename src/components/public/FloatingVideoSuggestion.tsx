'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { PlayCircle, X } from 'lucide-react';

export interface FloatingVideoProp {
  title: string;
  thumbnailUrl?: string;
  mediaUrl?: string;
  href: string;
  isLive?: boolean;
}

export function FloatingVideoSuggestion({ video }: { video: FloatingVideoProp | null }) {
  const pathname = usePathname();
  const lang = useSelector((state: RootState) => state.ui.lang);
  const hi = lang === 'hi';

  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [playingInline, setPlayingInline] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 340) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!video || dismissed || !visible || pathname === '/breaking' || pathname.startsWith('/admin')) {
    return null;
  }

  const isDirectVideo =
    video.mediaUrl &&
    (video.mediaUrl.endsWith('.mp4') ||
      video.mediaUrl.endsWith('.webm') ||
      video.mediaUrl.includes('/uploads/'));

  return (
    <div className="fixed bottom-4 right-4 z-40 w-72 sm:w-80 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl">
      <div className="relative aspect-video w-full bg-neutral-950">
        {playingInline && video.mediaUrl ? (
          isDirectVideo ? (
            <video
              src={video.mediaUrl}
              autoPlay
              controls
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <iframe
              src={video.mediaUrl}
              title={video.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )
        ) : (
          <button
            type="button"
            onClick={() => (video.mediaUrl ? setPlayingInline(true) : null)}
            className="relative block h-full w-full group text-left"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                video.thumbnailUrl ||
                'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80'
              }
              alt={video.title}
              className="h-full w-full object-cover opacity-85 group-hover:scale-105 transition-transform"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#c8102e] shadow-lg">
                <PlayCircle className="h-7 w-7" />
              </div>
            </div>
            {video.isLive && (
              <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-[#c8102e] px-2 py-0.5 text-[10px] font-black uppercase text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                LIVE
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close video suggestion"
          className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-[#c8102e]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="p-3">
        <span className="block text-[10px] font-extrabold uppercase text-[#c8102e]">
          {video.isLive
            ? hi
              ? 'अभी लाइव चल रहा है'
              : 'Live Now'
            : hi
              ? 'अभी देखें'
              : 'Now Playing'}
        </span>
        <Link
          href={video.href}
          className="mt-0.5 block text-xs font-bold leading-snug text-neutral-950 hover:text-[#c8102e] line-clamp-2"
        >
          {video.title}
        </Link>
      </div>
    </div>
  );
}
