'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { Radio, MessageSquare, Send, Newspaper } from 'lucide-react';
import { timeAgo } from '@/lib/utils';
import { toYouTubeEmbedUrl } from '@/lib/youtube';

interface LiveFeedItem {
  _id: string;
  title: string;
  slug: string;
  publishedAt?: string;
  categoryName?: string;
}

interface ChatMessage {
  id: string;
  author: string;
  text: string;
  time: string;
}

function formatAutoplayUrl(rawUrl: string): string {
  if (!rawUrl || rawUrl === 'https://www.youtube.com/embed/live_stream?channel=UC') return '';
  const yt = toYouTubeEmbedUrl(rawUrl, true);
  if (yt) return yt.replace('mute=1', 'mute=0');
  return rawUrl;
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
}: {
  streamTitle: string;
  streamUrl: string;
  isLive?: boolean;
  reporterName?: string;
  location?: string;
  tickerText?: string;
  viewerCount?: number;
  breakingFeed: LiveFeedItem[];
}) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  const hi = lang === 'hi';

  const [activeTab, setActiveTab] = useState<'chat' | 'updates'>('chat');
  const [chatName, setChatName] = useState('');
  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      author: 'Amar Vardan Desk',
      text: hi
        ? 'अमर वरदान लाइव न्यूज़ में आपका स्वागत है। अपने विचार और प्रश्न यहाँ साझा करें।'
        : 'Welcome to Amar Vardan Live News. Share your thoughts and questions here.',
      time: 'Live',
    },
  ]);

  const istTime = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  }).format(new Date());

  const finalUrl = formatAutoplayUrl(streamUrl);
  const isDirectVideo =
    finalUrl.endsWith('.mp4') || finalUrl.endsWith('.webm') || finalUrl.includes('/uploads/');

  const [studioFrame, setStudioFrame] = useState('');

  useEffect(() => {
    if (!isLive || finalUrl) {
      setStudioFrame('');
      return;
    }
    let active = true;
    const poll = () => {
      fetch('/api/live-frame')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!active) return;
          if (d?.success && d.data?.active && d.data.frame) {
            setStudioFrame(d.data.frame);
          } else {
            setStudioFrame('');
          }
        })
        .catch(() => {});
    };
    poll();
    const timer = setInterval(poll, 700);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isLive, finalUrl]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    const nowLabel = new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setMessages((prev) => [
      {
        id: `${Date.now()}`,
        author: chatName.trim() || (hi ? 'दर्शक' : 'Viewer'),
        text: chatText.trim(),
        time: nowLabel,
      },
      ...prev,
    ]);
    setChatText('');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left: 24x7 Live Video Player (Autoplay + Sound On by Default) */}
      <div className="lg:col-span-8">
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-black shadow-sm">
          <div className="relative aspect-video w-full bg-neutral-950">
            {finalUrl ? (
              isDirectVideo ? (
                <video
                  src={finalUrl}
                  autoPlay
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <iframe
                  src={finalUrl}
                  title={streamTitle}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )
            ) : studioFrame ? (
              <div className="relative h-full w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={studioFrame}
                  alt={streamTitle}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded bg-[#c8102e] px-2.5 py-1 text-[11px] font-black uppercase text-white shadow">
                  <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                  LIVE STUDIO
                </span>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-white/80 p-6 text-center">
                <Radio className="h-12 w-12 text-[#c8102e] animate-pulse mb-3" />
                <p className="font-serif text-lg font-bold">
                  {hi ? 'अमर वरदान लाइव न्यूज़ डेस्क' : 'Amar Vardan Live News Desk'}
                </p>
                <p className="text-xs text-neutral-400 mt-1">
                  {hi
                    ? 'लाइव स्ट्रीम URL एडमिन → लाइव ब्रॉडकास्ट स्टूडियो से जोड़ें।'
                    : 'Set your Live Stream URL in Admin → Live Broadcast Studio.'}
                </p>
              </div>
            )}
          </div>

          {/* Broadcast Ticker Bar */}
          <div className="flex items-center justify-between bg-neutral-900 text-white text-xs">
            <div className="flex items-center gap-2.5 px-3 py-2 min-w-0">
              <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#c8102e] px-2 py-0.5 text-[10px] font-black uppercase">
                <span
                  className={`h-1.5 w-1.5 rounded-full bg-white ${isLive ? 'animate-pulse' : ''}`}
                />
                {isLive ? 'LIVE' : 'OFF AIR'}
              </span>
              <span className="truncate font-semibold">
                {tickerText || breakingFeed[0]?.title || streamTitle}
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
            {reporterName && <span>{reporterName}</span>}
            {location && <span>&bull; {location}</span>}
          </div>
          <h1 className="font-serif text-2xl font-black text-neutral-950">{streamTitle}</h1>
        </div>
      </div>

      {/* Right: Live Comments / Chat + Live Updates */}
      <div className="lg:col-span-4">
        <div className="rounded-xl border border-neutral-200 bg-white shadow-xs overflow-hidden flex flex-col h-[500px]">
          <div className="flex items-center justify-center gap-2 border-b border-neutral-200 bg-neutral-50 p-3">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'chat'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white text-neutral-700 border border-neutral-300'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {hi ? 'लाइव कमेंट' : 'Live Comments'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('updates')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'updates'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white text-neutral-700 border border-neutral-300'
              }`}
            >
              <Newspaper className="h-3.5 w-3.5" />
              {hi ? 'ब्रेकिंग अपडेट' : 'Live Updates'}
            </button>
          </div>

          {activeTab === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className="rounded-lg border border-neutral-100 bg-neutral-50 p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#c8102e]">{m.author}</span>
                      <span className="text-neutral-400">{m.time}</span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-800 leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendChat}
                className="border-t border-neutral-200 bg-neutral-50 p-3 space-y-2"
              >
                <input
                  type="text"
                  value={chatName}
                  onChange={(e) => setChatName(e.target.value)}
                  placeholder={hi ? 'आपका नाम (वैकल्पिक)' : 'Your name (optional)'}
                  className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs focus:border-[#c8102e] focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    placeholder={hi ? 'लाइव कमेंट लिखें...' : 'Write a live comment...'}
                    className="flex-1 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs focus:border-[#c8102e] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded bg-[#c8102e] px-3 py-1.5 text-white hover:bg-[#9e0c24]"
                    aria-label="Send comment"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 p-4 space-y-3">
              {breakingFeed.length === 0 ? (
                <p className="text-xs text-neutral-500 text-center py-8">
                  {hi ? 'अभी कोई लाइव अपडेट नहीं है।' : 'No live dispatches at the moment.'}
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
          )}
        </div>
      </div>
    </div>
  );
}
