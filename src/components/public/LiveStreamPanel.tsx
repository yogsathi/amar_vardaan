'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Radio, PlayCircle, MessageSquare, BarChart2 } from 'lucide-react';
import { timeAgo } from '@/lib/utils';

interface LiveFeedItem {
  _id: string;
  title: string;
  slug: string;
  publishedAt?: string;
  categoryName?: string;
}

interface VideoItem {
  _id: string;
  title: string;
  thumbnailUrl: string;
  mediaUrl: string;
}

export function LiveStreamPanel({
  streamTitle,
  streamUrl,
  isLive = true,
  reporterName = '',
  location = '',
  tickerText = '',
  viewerCount = 0,
  breakingFeed,
  videos,
}: {
  streamTitle: string;
  streamUrl: string;
  isLive?: boolean;
  reporterName?: string;
  location?: string;
  tickerText?: string;
  viewerCount?: number;
  breakingFeed: LiveFeedItem[];
  videos: VideoItem[];
}) {
  const [activeTab, setActiveTab] = useState<'updates' | 'poll'>('updates');
  const [activeVideo, setActiveVideo] = useState<{ title: string; url: string }>({
    title: streamTitle,
    url: videos[0]?.mediaUrl || streamUrl,
  });
  const [pollVote, setPollVote] = useState<'yes' | 'no' | null>(null);

  const istTime = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  }).format(new Date());

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: 24x7 Live Video Player + Breaking Ticker Bar */}
      <div className="lg:col-span-8">
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-black shadow-sm">
          <div className="relative aspect-video w-full bg-neutral-950">
            {activeVideo.url ? (
              <iframe
                src={activeVideo.url}
                title={activeVideo.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-white/80 p-6 text-center">
                <Radio className="h-12 w-12 text-[#c8102e] animate-pulse mb-3" />
                <p className="font-serif text-lg font-bold">Amar Vardan Live Desk</p>
                <p className="text-xs text-neutral-400 mt-1">
                  Configure your Live Stream URL in Admin &rarr; Site Settings.
                </p>
              </div>
            )}
          </div>

          {/* Broadcast Ticker Bar inside Player Frame */}
          <div className="flex items-center justify-between bg-neutral-900 text-white text-xs">
            <div className="flex items-center gap-2.5 px-3 py-2 min-w-0">
              <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#c8102e] px-2 py-0.5 text-[10px] font-black uppercase">
                <span className={`h-1.5 w-1.5 rounded-full bg-white ${isLive ? 'animate-pulse' : ''}`} />
                {isLive ? 'LIVE' : 'OFF AIR'}
              </span>
              <span className="truncate font-semibold">
                {tickerText || breakingFeed[0]?.title || activeVideo.title}
              </span>
            </div>
            <div className="shrink-0 bg-[#c8102e] px-3 py-2 font-bold">
              {viewerCount > 0 ? `${viewerCount.toLocaleString()} watching • ` : ''}
              {istTime} IST
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#c8102e] mb-1">
            {reporterName && <span>Reporter: {reporterName}</span>}
            {location && <span>&bull; {location}</span>}
          </div>
          <h1 className="font-serif text-2xl font-black text-neutral-950">
            {activeVideo.title}
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Streaming live 24&times;7 from the Amar Vardan Magazine newsroom, bringing verified
            breaking dispatches, national policy briefings, and ground reports.
          </p>
        </div>

        {/* Switchable Live / Featured Video Clips */}
        {videos.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-neutral-800">
              More Live &amp; Video Dispatches
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {videos.map((v) => (
                <button
                  key={v._id}
                  type="button"
                  onClick={() =>
                    setActiveVideo({ title: v.title, url: v.mediaUrl || streamUrl })
                  }
                  className="group text-left"
                >
                  <div className="relative aspect-video overflow-hidden rounded-lg bg-neutral-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={v.thumbnailUrl}
                      alt={v.title}
                      className="h-full w-full object-cover opacity-85 group-hover:scale-105 transition-transform"
                    />
                    <PlayCircle className="absolute inset-0 m-auto h-9 w-9 text-white drop-shadow" />
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-neutral-900 group-hover:text-[#c8102e] line-clamp-2">
                    {v.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: Live Updates / Poll Card (matching screenshot) */}
      <div className="lg:col-span-4">
        <div className="rounded-xl border border-neutral-200 bg-white shadow-xs overflow-hidden flex flex-col h-full max-h-[540px]">
          <div className="flex items-center justify-center gap-2 border-b border-neutral-200 bg-neutral-50 p-3">
            <button
              type="button"
              onClick={() => setActiveTab('updates')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'updates'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white text-neutral-700 border border-neutral-300'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Live Updates
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('poll')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'poll'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white text-neutral-700 border border-neutral-300'
              }`}
            >
              <BarChart2 className="h-3.5 w-3.5" />
              Poll
            </button>
          </div>

          {activeTab === 'updates' ? (
            <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 p-4 space-y-3">
              {breakingFeed.length === 0 ? (
                <p className="text-xs text-neutral-500 text-center py-8">
                  No live dispatches at the moment.
                </p>
              ) : (
                breakingFeed.map((item) => (
                  <div key={item._id} className="pt-3 first:pt-0">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold uppercase text-[#c8102e]">
                        {item.categoryName || 'Breaking'}
                      </span>
                      {item.publishedAt && (
                        <span className="text-neutral-400">{timeAgo(item.publishedAt)}</span>
                      )}
                    </div>
                    <Link
                      href={`/news/${item.slug}`}
                      className="mt-1 block text-xs font-semibold leading-snug text-neutral-900 hover:text-[#c8102e]"
                    >
                      {item.title}
                    </Link>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="p-5 space-y-4">
              <span className="inline-block rounded bg-[#c8102e] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                Reader Poll
              </span>
              <h3 className="text-sm font-bold text-neutral-950 leading-snug">
                Should tier-2 cities prioritize electric public transit over new highway flyovers?
              </h3>
              <div className="space-y-2.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setPollVote('yes')}
                  className={`w-full rounded border px-4 py-2.5 text-left transition-colors ${
                    pollVote === 'yes'
                      ? 'border-[#c8102e] bg-red-50 text-[#c8102e]'
                      : 'border-neutral-300 hover:border-neutral-900'
                  }`}
                >
                  Yes — Expand electric bus &amp; metro networks
                  {pollVote && <span className="float-right font-bold">68%</span>}
                </button>
                <button
                  type="button"
                  onClick={() => setPollVote('no')}
                  className={`w-full rounded border px-4 py-2.5 text-left transition-colors ${
                    pollVote === 'no'
                      ? 'border-[#c8102e] bg-red-50 text-[#c8102e]'
                      : 'border-neutral-300 hover:border-neutral-900'
                  }`}
                >
                  No — Focus on road &amp; flyover capacity first
                  {pollVote && <span className="float-right font-bold">32%</span>}
                </button>
              </div>
              {pollVote && (
                <p className="text-[11px] text-emerald-700 font-medium">
                  Thank you for sharing your view!
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
