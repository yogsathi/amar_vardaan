'use client';

import React, { useEffect, useState } from 'react';

interface AdItem {
  _id: string;
  title: string;
  imageUrl?: string;
  targetUrl?: string;
  altText?: string;
  htmlCode?: string;
}

export function AdSlot({
  placement,
  className = '',
}: {
  placement: 'header' | 'sidebar' | 'in_article' | 'homepage_banner';
  className?: string;
}) {
  const [ad, setAd] = useState<AdItem | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/ads?placement=${placement}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const list = data?.data?.ads || [];
        if (list.length > 0) {
          const chosen = list[0];
          setAd(chosen);
          fetch(`/api/ads/${chosen._id}/track`, {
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
  }, [placement]);

  if (!ad) return null;

  const handleClick = () => {
    fetch(`/api/ads/${ad._id}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'click' }),
    }).catch(() => {});
  };

  return (
    <div className={`rounded border border-neutral-200 bg-neutral-50 p-2 text-center ${className}`}>
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
        Advertisement
      </span>
      {ad.imageUrl ? (
        <a
          href={ad.targetUrl || '#'}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={handleClick}
          className="block overflow-hidden rounded"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ad.imageUrl}
            alt={ad.altText || ad.title}
            loading="lazy"
            className="mx-auto max-h-48 w-auto object-contain"
          />
        </a>
      ) : ad.htmlCode ? (
        <div
          onClick={handleClick}
          className="text-sm text-neutral-700"
          dangerouslySetInnerHTML={{ __html: ad.htmlCode }}
        />
      ) : null}
    </div>
  );
}
