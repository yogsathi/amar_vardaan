'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface CurtainAdDoc {
  _id: string;
  title: string;
  imageUrl?: string;
  targetUrl?: string;
  altText?: string;
  htmlCode?: string;
  heightPx?: number;
}

function CurtainSide({
  ad,
  side,
}: {
  ad: CurtainAdDoc | null;
  side: 'left' | 'right';
}) {
  const [closed, setClosed] = useState(false);

  if (!ad || closed) return null;

  const trackClick = () => {
    fetch(`/api/ads/${ad._id}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'click' }),
    }).catch(() => {});
  };

  return (
    <aside
      aria-label={`${side} curtain advertisement`}
      className={`hidden xl:block absolute top-4 bottom-4 z-30 w-[130px] 2xl:w-[155px] pointer-events-none ${
        side === 'left' ? 'left-2' : 'right-2'
      }`}
    >
      <div className="sticky top-16 pointer-events-auto relative rounded-lg border border-neutral-200 bg-white p-1 shadow-md">
        <button
          type="button"
          onClick={() => setClosed(true)}
          aria-label={`Close ${side} ad`}
          className="absolute -top-2 -right-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-900 text-white shadow hover:bg-[#c8102e]"
        >
          <X className="h-3 w-3" />
        </button>

        {ad.imageUrl ? (
          <a
            href={ad.targetUrl || '#'}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={trackClick}
            className="block overflow-hidden rounded"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ad.imageUrl}
              alt={ad.altText || ad.title}
              style={{
                height: ad.heightPx && ad.heightPx > 0 ? `${ad.heightPx}px` : '520px',
              }}
              className="w-full object-cover"
            />
          </a>
        ) : ad.htmlCode ? (
          <div
            onClick={trackClick}
            className="text-xs text-neutral-700"
            dangerouslySetInnerHTML={{ __html: ad.htmlCode }}
          />
        ) : null}
      </div>
    </aside>
  );
}

export function CurtainAds() {
  const [leftAd, setLeftAd] = useState<CurtainAdDoc | null>(null);
  const [rightAd, setRightAd] = useState<CurtainAdDoc | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/ads?placement=left_curtain').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/ads?placement=right_curtain').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([lRes, rRes]) => {
        if (!active) return;
        const l = lRes?.data?.ads?.[0] || null;
        const r = rRes?.data?.ads?.[0] || null;
        if (l) {
          setLeftAd(l);
          fetch(`/api/ads/${l._id}/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event: 'impression' }),
          }).catch(() => {});
        }
        if (r) {
          setRightAd(r);
          fetch(`/api/ads/${r._id}/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event: 'impression' }),
          }).catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <CurtainSide ad={leftAd} side="left" />
      <CurtainSide ad={rightAd} side="right" />
    </>
  );
}
