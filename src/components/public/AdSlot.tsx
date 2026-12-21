'use client';

import React, { useEffect, useState } from 'react';
import type { AdPlacement } from '@/models/Advertisement';

interface AdItem {
  _id: string;
  title: string;
  imageUrl?: string;
  targetUrl?: string;
  altText?: string;
  htmlCode?: string;
  heightPx?: number;
  widthPercent?: number;
}

export function AdSlot({
  placement,
  className = '',
  compact = false,
  fullBleed = false,
  maxItems = 1,
}: {
  placement: AdPlacement;
  className?: string;
  compact?: boolean;
  fullBleed?: boolean;
  maxItems?: number;
}) {
  const [ads, setAds] = useState<AdItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch(`/api/ads?placement=${placement}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const list: AdItem[] = (data?.data?.ads || []).slice(0, maxItems);
        if (list.length > 0) {
          setAds(list);
          list.forEach((item) => {
            fetch(`/api/ads/${item._id}/track`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ event: 'impression' }),
            }).catch(() => {});
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [placement, maxItems]);

  if (ads.length === 0) return null;

  const trackClick = (id: string) => {
    fetch(`/api/ads/${id}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'click' }),
    }).catch(() => {});
  };

  if (ads.length > 1) {
    return (
      <div
        className={`grid grid-cols-1 gap-3 ${
          ads.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
        } ${className}`}
      >
        {ads.map((ad) => (
          <div
            key={ad._id}
            className="rounded border border-neutral-200 bg-neutral-50 p-2 text-center"
          >
            <span className="mb-1 block text-[9px] font-semibold uppercase tracking-widest text-neutral-400">
              विज्ञापन
            </span>
            {ad.imageUrl ? (
              <a
                href={ad.targetUrl || '#'}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() => trackClick(ad._id)}
                className="block overflow-hidden rounded"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ad.imageUrl}
                  alt={ad.altText || ad.title}
                  loading="lazy"
                  style={{
                    height: ad.heightPx && ad.heightPx > 0 ? `${ad.heightPx}px` : undefined,
                    width: ad.widthPercent ? `${ad.widthPercent}%` : '100%',
                  }}
                  className="mx-auto max-h-48 object-contain"
                />
              </a>
            ) : ad.htmlCode ? (
              <div
                onClick={() => trackClick(ad._id)}
                className="text-sm text-neutral-700"
                dangerouslySetInnerHTML={{ __html: ad.htmlCode }}
              />
            ) : null}
          </div>
        ))}
      </div>
    );
  }

  const ad = ads[0];

  return (
    <div
      className={`${
        compact
          ? 'flex items-center justify-center w-full'
          : fullBleed
          ? 'w-full overflow-hidden rounded-lg border border-neutral-200 bg-white'
          : 'rounded border border-neutral-200 bg-neutral-50 p-2 text-center'
      } ${className}`}
    >
      {!compact && !fullBleed && (
        <span className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
          Advertisement
        </span>
      )}
      {ad.imageUrl ? (
        <a
          href={ad.targetUrl || '#'}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() => trackClick(ad._id)}
          className="block overflow-hidden rounded w-full"
          style={{
            width: fullBleed ? '100%' : ad.widthPercent ? `${ad.widthPercent}%` : '100%',
            margin: '0 auto',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ad.imageUrl}
            alt={ad.altText || ad.title}
            loading="lazy"
            style={{
              height: ad.heightPx && ad.heightPx > 0 ? `${ad.heightPx}px` : undefined,
            }}
            className={`mx-auto w-full ${
              fullBleed
                ? 'object-cover'
                : compact
                ? 'object-contain max-h-20 sm:max-h-24'
                : ad.heightPx
                ? 'object-contain'
                : 'object-contain max-h-56'
            }`}
          />
        </a>
      ) : ad.htmlCode ? (
        <div
          onClick={() => trackClick(ad._id)}
          className="text-sm text-neutral-700"
          dangerouslySetInnerHTML={{ __html: ad.htmlCode }}
        />
      ) : null}
    </div>
  );
}
