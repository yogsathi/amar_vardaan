'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface PopupAd {
  _id: string;
  title: string;
  imageUrl?: string;
  targetUrl?: string;
  altText?: string;
  htmlCode?: string;
}

export function PopupAdModal() {
  const [ad, setAd] = useState<PopupAd | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (sessionStorage.getItem('av_popup_ad_seen')) return;

    fetch('/api/ads?placement=popup')
      .then((r) => r.json())
      .then((data) => {
        const list: PopupAd[] = data?.data?.ads || [];
        if (list.length > 0) {
          setAd(list[0]);
          setOpen(true);
          sessionStorage.setItem('av_popup_ad_seen', '1');
          fetch(`/api/ads/${list[0]._id}/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event: 'impression' }),
          }).catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  if (!open || !ad) return null;

  const handleClick = () => {
    fetch(`/api/ads/${ad._id}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'click' }),
    }).catch(() => {});
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="relative w-full max-w-md rounded-xl bg-white p-3 shadow-2xl">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Sponsored / विज्ञापन
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close popup ad"
            className="rounded-full bg-neutral-100 p-1 text-neutral-700 hover:bg-neutral-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {ad.imageUrl ? (
          <a
            href={ad.targetUrl || '#'}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={handleClick}
            className="block overflow-hidden rounded-lg"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ad.imageUrl}
              alt={ad.altText || ad.title}
              className="w-full max-h-[70vh] object-contain"
            />
          </a>
        ) : ad.htmlCode ? (
          <div
            onClick={handleClick}
            className="text-sm text-neutral-800"
            dangerouslySetInnerHTML={{ __html: ad.htmlCode }}
          />
        ) : null}
      </div>
    </div>
  );
}
