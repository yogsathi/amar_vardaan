'use client';

import React, { useEffect, useState } from 'react';
import { Upload, X, Search, Check, Film } from 'lucide-react';

interface MediaItem {
  _id: string;
  title: string;
  url: string;
  resourceType: 'image' | 'video';
  altText: string;
  format: string;
}

export function MediaPickerModal({
  open,
  initialType = 'all',
  onClose,
  onSelect,
}: {
  open: boolean;
  initialType?: 'all' | 'image' | 'video';
  onClose: () => void;
  onSelect: (url: string, altText?: string, resourceType?: 'image' | 'video') => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video'>(initialType);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [externalUrl, setExternalUrl] = useState('');

  const loadMedia = async (search = q, type = typeFilter) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '40' });
      if (type !== 'all') params.set('type', type);
      if (search.trim()) params.set('q', search.trim());
      const res = await fetch(`/api/media?${params.toString()}`);
      const data = await res.json();
      if (data.success) setItems(data.data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setTypeFilter(initialType);
      loadMedia('', initialType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialType]);

  if (!open) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name.replace(/\.[^/.]+$/, ''));
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.data.media) {
        const m = data.data.media;
        onSelect(m.url, m.altText, m.resourceType);
        onClose();
      } else {
        alert(data.error || 'Upload failed');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-lg bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-neutral-950">
              Media Library (Images Auto-Converted to WebP &amp; Videos)
            </h3>
            <p className="text-xs text-neutral-500">
              Select from Media Library or upload a new image (auto-WebP) / MP4 or WebM video.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-neutral-500 hover:text-neutral-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50 px-5 py-3">
          <div className="flex items-center gap-2">
            {(['all', 'image', 'video'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTypeFilter(t);
                  loadMedia(q, t);
                }}
                className={`rounded px-3 py-1.5 text-xs font-bold uppercase ${
                  typeFilter === t
                    ? 'bg-neutral-900 text-white'
                    : 'bg-white border border-neutral-300 text-neutral-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                loadMedia(e.target.value, typeFilter);
              }}
              placeholder="Search media..."
              className="w-full rounded border border-neutral-300 bg-white pl-9 pr-3 py-1.5 text-sm"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#c8102e] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#9e0c24]">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload Image / Video'}
            <input
              type="file"
              accept="image/*,video/mp4,video/webm"
              onChange={handleUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="text-center text-sm text-neutral-500 py-10">Loading Media Library...</p>
          ) : items.length === 0 ? (
            <p className="text-center text-sm text-neutral-500 py-10">
              No media items found. Upload an image or video above.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => {
                    onSelect(item.url, item.altText || item.title, item.resourceType);
                    onClose();
                  }}
                  className="group relative overflow-hidden rounded border border-neutral-200 bg-neutral-50 text-left hover:border-[#c8102e]"
                >
                  <div className="aspect-video overflow-hidden bg-neutral-900 flex items-center justify-center">
                    {item.resourceType === 'video' ? (
                      <div className="relative h-full w-full flex items-center justify-center bg-neutral-900 text-white">
                        <video src={item.url} className="h-full w-full object-cover opacity-75" />
                        <Film className="absolute h-8 w-8 text-white drop-shadow" />
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.altText || item.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                    )}
                  </div>
                  <div className="p-2">
                    <p className="truncate text-xs font-semibold text-neutral-800">{item.title}</p>
                    <span className="text-[10px] uppercase text-emerald-700 font-bold">
                      {item.resourceType} &bull; {item.format || 'webp'}
                    </span>
                  </div>
                  <span className="absolute right-2 top-2 hidden rounded-full bg-[#c8102e] p-1 text-white group-hover:block">
                    <Check className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-neutral-200 bg-neutral-50 px-5 py-3">
          <input
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="Or paste Image / Video / YouTube Embed URL (https://...)"
            className="flex-1 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            disabled={!externalUrl.trim()}
            onClick={() => {
              const url = externalUrl.trim();
              const isVid =
                url.includes('youtube.com') ||
                url.includes('vimeo.com') ||
                url.endsWith('.mp4') ||
                url.endsWith('.webm');
              onSelect(url, '', isVid ? 'video' : 'image');
              setExternalUrl('');
              onClose();
            }}
            className="rounded bg-neutral-900 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40"
          >
            Insert URL
          </button>
        </div>
      </div>
    </div>
  );
}
