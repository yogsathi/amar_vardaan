'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';
import { Upload, Trash2, Copy, Camera, Image as ImageIcon, Video as VideoIcon } from 'lucide-react';

interface MediaDoc {
  _id: string;
  title: string;
  url: string;
  resourceType: 'image' | 'video';
  altText: string;
  sizeBytes: number;
}

interface GalleryDoc {
  _id: string;
  title: string;
  type: 'photo' | 'video';
  thumbnailUrl: string;
  mediaUrl: string;
}

export default function AdminMediaPage() {
  const [tab, setTab] = useState<'media' | 'gallery'>('media');
  const [items, setItems] = useState<MediaDoc[]>([]);
  const [gallery, setGallery] = useState<GalleryDoc[]>([]);
  const [q, setQ] = useState('');
  const [uploading, setUploading] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'thumbnail' | 'video' | null>(null);

  const [galleryForm, setGalleryForm] = useState({
    title: '',
    type: 'photo' as 'photo' | 'video',
    thumbnailUrl: '',
    mediaUrl: '',
    description: '',
  });

  const loadMedia = async () => {
    const res = await fetch(`/api/media?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    if (data.success) setItems(data.data.items || []);
  };

  const loadGallery = async () => {
    const res = await fetch('/api/gallery?scope=admin');
    const data = await res.json();
    if (data.success) setGallery(data.data.items || []);
  };

  useEffect(() => {
    loadMedia();
    loadGallery();
  }, [q]);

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
      if (!data.success) alert(data.error || 'Upload failed');
      else loadMedia();
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!confirm('Delete this media file permanently?')) return;
    await fetch(`/api/media/${id}`, { method: 'DELETE' });
    loadMedia();
  };

  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(galleryForm),
    });
    const data = await res.json();
    if (data.success) {
      setGalleryForm({ title: '', type: 'photo', thumbnailUrl: '', mediaUrl: '', description: '' });
      loadGallery();
    } else {
      alert(data.error || 'Failed to add gallery item');
    }
  };

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-serif text-2xl font-black text-neutral-950">Media &amp; Galleries</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('media')}
            className={`rounded px-4 py-2 text-xs font-bold uppercase ${
              tab === 'media' ? 'bg-[#c8102e] text-white' : 'bg-white border border-neutral-300'
            }`}
          >
            Media Library
          </button>
          <button
            type="button"
            onClick={() => setTab('gallery')}
            className={`rounded px-4 py-2 text-xs font-bold uppercase ${
              tab === 'gallery' ? 'bg-[#c8102e] text-white' : 'bg-white border border-neutral-300'
            }`}
          >
            Photo &amp; Video Galleries
          </button>
        </div>
      </div>

      {tab === 'media' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded border border-neutral-200 bg-white p-4">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search media by title or alt text..."
              className="w-full sm:w-72 rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#c8102e] px-4 py-2 text-sm font-bold text-white hover:bg-[#9e0c24]">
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((m) => (
              <div key={m._id} className="overflow-hidden rounded border border-neutral-200 bg-white">
                <div className="aspect-video bg-neutral-100">
                  {m.resourceType === 'video' ? (
                    <video src={m.url} controls className="h-full w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.url} alt={m.altText || m.title} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">{m.title}</p>
                  <p className="text-[11px] text-neutral-500">
                    {m.resourceType.toUpperCase()} &bull; {Math.round(m.sizeBytes / 1024)} KB
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(m.url)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#c8102e] hover:underline"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMedia(m._id)}
                      className="text-neutral-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateGallery}
            className="lg:col-span-4 rounded border border-neutral-200 bg-white p-5 space-y-3 h-fit"
          >
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
              <Camera className="h-5 w-5 text-[#c8102e]" /> Add Gallery Item
            </h2>
            <input
              type="text"
              required
              placeholder="Title *"
              value={galleryForm.title}
              onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <select
              value={galleryForm.type}
              onChange={(e) =>
                setGalleryForm({ ...galleryForm, type: e.target.value as 'photo' | 'video' })
              }
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            >
              <option value="photo">Photo Gallery</option>
              <option value="video">Video News</option>
            </select>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setPickerTarget('thumbnail')}
                className="inline-flex w-full items-center justify-center gap-2 rounded bg-neutral-900 py-2 text-xs font-bold uppercase text-white hover:bg-[#c8102e]"
              >
                <ImageIcon className="h-4 w-4" />
                Select / Upload Thumbnail (WebP)
              </button>
              <input
                type="text"
                required
                placeholder="Thumbnail Image URL *"
                value={galleryForm.thumbnailUrl}
                onChange={(e) => setGalleryForm({ ...galleryForm, thumbnailUrl: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
              />
            </div>
            {galleryForm.type === 'video' && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setPickerTarget('video')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded border border-neutral-900 py-2 text-xs font-bold uppercase text-neutral-900 hover:bg-neutral-900 hover:text-white"
                >
                  <VideoIcon className="h-4 w-4" />
                  Select / Upload Video from Media
                </button>
                <input
                  type="text"
                  placeholder="Video URL / YouTube Embed URL"
                  value={galleryForm.mediaUrl}
                  onChange={(e) => setGalleryForm({ ...galleryForm, mediaUrl: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
                />
              </div>
            )}
            <textarea
              rows={2}
              placeholder="Description"
              value={galleryForm.description}
              onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded bg-[#c8102e] py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
            >
              Publish to Gallery
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {gallery.map((g) => (
              <div key={g._id} className="rounded border border-neutral-200 bg-white overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.thumbnailUrl} alt={g.title} className="h-40 w-full object-cover" />
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#c8102e]">{g.type}</span>
                    <p className="font-semibold text-sm">{g.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/gallery?id=${g._id}`, { method: 'DELETE' });
                      loadGallery();
                    }}
                    className="text-neutral-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <MediaPickerModal
        open={pickerTarget !== null}
        initialType={pickerTarget === 'video' ? 'video' : 'image'}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget === 'thumbnail') {
            setGalleryForm((prev) => ({ ...prev, thumbnailUrl: url }));
          } else if (pickerTarget === 'video') {
            setGalleryForm((prev) => ({ ...prev, mediaUrl: url }));
          }
        }}
      />
    </AdminShell>
  );
}
